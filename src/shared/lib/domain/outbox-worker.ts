import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { dispatchOrderEvent } from "@/shared/lib/domain/order-events";
import type { OrderStatus } from "@/shared/lib/constants/order-status";
import { randomUUID } from "crypto";

// ══════════════════════════════════════════════════════════════
// Outbox Worker — Production-Grade Event Processor
// ══════════════════════════════════════════════════════════════
//
// DELIVERY: At-least-once (guaranteed by transactional outbox).
//
// CONCURRENCY SAFETY: Select → Conditional Claim Per Row
//   - Worker selects BATCH_SIZE candidates (limited)
//   - Claims each row individually with WHERE id + unclaimed guard
//   - Only processes rows it successfully claimed
//   - No mass updateMany → no over-claim contention
//
// OWNERSHIP: lockedBy UUID per worker invocation
//   - Each claimed row is stamped with the worker's UUID
//   - Stale locks (>60s) are reclaimable by other workers

const MAX_ATTEMPTS = 5;
const BATCH_SIZE = 20;
const LOCK_TIMEOUT_MS = 60_000; // 60 seconds — stale lock threshold

// ── Main Worker ──

/** Select candidates, claim per-row, process owned events. */
export async function processOutboxEvents(): Promise<number> {
    const workerId = randomUUID();
    const lockThreshold = new Date(Date.now() - LOCK_TIMEOUT_MS);

    // Step 1: SELECT candidates (limited to BATCH_SIZE)
    const candidates = await prisma.orderEventOutbox.findMany({
        where: {
            processed: false,
            attempts: { lt: MAX_ATTEMPTS },
            OR: [
                { lockedAt: null },
                { lockedAt: { lt: lockThreshold } }, // Stale lock — previous worker crashed
            ],
        },
        orderBy: { createdAt: "asc" },
        take: BATCH_SIZE,
        select: { id: true },
    });

    if (candidates.length === 0) return 0;

    // Step 2: CLAIM each row individually (atomic per-row)
    // Only succeeds if the row is still unclaimed at claim time
    const claimedIds: string[] = [];

    for (const candidate of candidates) {
        const { count } = await prisma.orderEventOutbox.updateMany({
            where: {
                id: candidate.id,
                processed: false,
                OR: [
                    { lockedAt: null },
                    { lockedAt: { lt: lockThreshold } },
                ],
            },
            data: {
                lockedAt: new Date(),
                lockedBy: workerId,
            },
        });

        if (count > 0) {
            claimedIds.push(candidate.id);
        }
        // count === 0 means another worker claimed this row first — skip
    }

    if (claimedIds.length === 0) return 0;

    // Step 3: FETCH full data for claimed events
    const claimedEvents = await prisma.orderEventOutbox.findMany({
        where: {
            id: { in: claimedIds },
            lockedBy: workerId, // Double-check ownership
        },
        orderBy: { createdAt: "asc" },
    });

    let processed = 0;

    for (const event of claimedEvents) {
        const payload = event.payload as {
            fromStatus: string;
            toStatus: string;
            changedBy: string;
            orderNumber: string;
        };

        try {
            // Step 4: DISPATCH — execute the domain event handler
            await dispatchOrderEvent({
                orderId: event.orderId,
                orderNumber: payload.orderNumber ?? "UNKNOWN",
                fromStatus: payload.fromStatus as OrderStatus,
                toStatus: payload.toStatus as OrderStatus,
                changedBy: payload.changedBy ?? "unknown",
                timestamp: event.createdAt,
                idempotencyKey: event.idempotencyKey,
            });

            // Step 5: MARK DONE — release ownership
            await prisma.orderEventOutbox.update({
                where: { id: event.id },
                data: {
                    processed: true,
                    processedAt: new Date(),
                    lockedAt: null,
                    lockedBy: null,
                    attempts: event.attempts + 1,
                },
            });

            processed++;
        } catch (error) {
            // Failure: increment attempt, release ownership for retry
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error(
                `[OutboxWorker:${workerId.slice(0, 8)}] Event ${event.id} failed ` +
                `(attempt ${event.attempts + 1}/${MAX_ATTEMPTS}):`,
                errorMessage,
            );

            await prisma.orderEventOutbox.update({
                where: { id: event.id },
                data: {
                    attempts: event.attempts + 1,
                    lastError: errorMessage,
                    lockedAt: null,
                    lockedBy: null,
                },
            });
        }
    }

    return processed;
}

// ── Dead Letter Queue (DLQ) ──

/** Count events that exhausted all retry attempts. */
export async function getDeadLetterCount(): Promise<number> {
    return prisma.orderEventOutbox.count({
        where: {
            processed: false,
            attempts: { gte: MAX_ATTEMPTS },
        },
    });
}

/** Retry all dead-letter events (reset attempt counter + lock). */
export async function retryDeadLetterEvents(): Promise<number> {
    const { count } = await prisma.orderEventOutbox.updateMany({
        where: {
            processed: false,
            attempts: { gte: MAX_ATTEMPTS },
        },
        data: {
            attempts: 0,
            lastError: null,
            lockedAt: null,
            lockedBy: null,
        },
    });
    return count;
}

// ── Outbox Cleanup ──

/** Delete processed outbox events older than the retention period.
 *  Dead-letter events (processed=false) are NEVER deleted — kept for debugging.
 *  Default retention: 7 days. Run this from a daily cron job.
 *  @returns Number of deleted rows. */
export async function cleanupProcessedEvents(retentionDays = 7): Promise<number> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

    const { count } = await prisma.orderEventOutbox.deleteMany({
        where: {
            processed: true,
            processedAt: { lt: cutoff },
        },
    });

    if (count > 0) {
        console.log(`[OutboxCleanup] Purged ${count} processed events older than ${retentionDays}d`);
    }

    return count;
}

/** Delete execution ledger entries older than the retention period.
 *  Default retention: 30 days (longer than outbox — last line of financial defense).
 *  Run from the same daily cron job as cleanupProcessedEvents.
 *  @returns Number of deleted rows. */
export async function cleanupProcessedEventsLedger(retentionDays = 30): Promise<number> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

    const { count } = await prisma.processedEvent.deleteMany({
        where: {
            executedAt: { lt: cutoff },
        },
    });

    if (count > 0) {
        console.log(`[LedgerCleanup] Purged ${count} ledger entries older than ${retentionDays}d`);
    }

    return count;
}

// ── Monitoring ──

/** Get outbox health metrics for admin dashboard. */
export async function getOutboxMetrics() {
    const staleThreshold = new Date(Date.now() - LOCK_TIMEOUT_MS);

    const [pending, deadLetter, processedToday, stuckLocked] = await Promise.all([
        prisma.orderEventOutbox.count({
            where: { processed: false, attempts: { lt: MAX_ATTEMPTS } },
        }),
        prisma.orderEventOutbox.count({
            where: { processed: false, attempts: { gte: MAX_ATTEMPTS } },
        }),
        prisma.orderEventOutbox.count({
            where: {
                processed: true,
                processedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
            },
        }),
        prisma.orderEventOutbox.count({
            where: {
                processed: false,
                lockedAt: { not: null, lt: staleThreshold },
            },
        }),
    ]);

    return {
        pending,
        deadLetter,
        processedToday,
        stuckLocked,
        healthy: deadLetter === 0 && stuckLocked === 0,
    };
}
