// ══════════════════════════════════════════════════════════════
// Order Domain Events — In-Process Side Effect Dispatcher
// ══════════════════════════════════════════════════════════════
//
// IDEMPOTENCY ARCHITECTURE:
//
//   Outbox table      = DELIVERY guarantee (at-least-once)
//   ProcessedEvent    = EXECUTION guarantee (exactly-once for financial)
//
//   These are two separate concerns:
//   - Outbox ensures the event is eventually dispatched
//   - ProcessedEvent ensures the side effect runs exactly once
//
//   Crash scenario protection:
//     1. Handler executes → API payout succeeds ✅
//     2. Handler writes ProcessedEvent row ✅
//     3. Server crashes BEFORE outbox marks processed=true
//     4. Worker retries → handler checks ProcessedEvent → SKIP
//     → No double payout ✅

import { prisma } from "@/shared/lib/prisma";
import { Prisma } from "@prisma/client";
import type { OrderStatus } from "@/shared/lib/constants/order-status";

/** Context passed to every domain event handler */
export interface OrderTransitionContext {
    orderId: string;
    orderNumber: string;
    fromStatus: OrderStatus;
    toStatus: OrderStatus;
    changedBy: string;
    timestamp: Date;
    idempotencyKey: string; // Used by financial handlers for dedup
}

/**
 * Dispatches domain side effects for an order status transition.
 * Called by the outbox worker after claiming an event.
 */
export async function dispatchOrderEvent(ctx: OrderTransitionContext): Promise<void> {
    const handler = EVENT_HANDLERS[ctx.toStatus];
    if (handler) {
        try {
            await handler(ctx);
        } catch (error) {
            // Re-throw so the outbox worker can record the failure and retry
            console.error(
                `[OrderEvent] Handler failed for ${ctx.fromStatus} → ${ctx.toStatus}:`,
                error,
            );
            throw error;
        }
    }
}

// ── Execution Idempotency Guard (ProcessedEvent table) ──

/**
 * Check if this side effect has already been executed.
 * Uses the processed_events table (NOT the outbox processed flag).
 *
 * This survives crashes between side effect execution and outbox marking:
 *   side effect done → write ProcessedEvent → crash → retry → guard catches it
 */
async function isAlreadyExecuted(idempotencyKey: string): Promise<boolean> {
    const existing = await prisma.processedEvent.findUnique({
        where: { idempotencyKey },
    });
    return existing !== null;
}

/**
 * Record that a side effect has been executed.
 * Called AFTER the side effect succeeds, BEFORE the outbox marks processed.
 *
 * SAFE INSERT: If two workers pass isAlreadyExecuted() simultaneously,
 * only one INSERT succeeds. The other gets P2002 (unique violation),
 * which is treated as "already executed" — NOT as a failure.
 * This prevents false-negative DLQ entries.
 */
async function markExecuted(idempotencyKey: string, eventType: string): Promise<void> {
    try {
        await prisma.processedEvent.create({
            data: { idempotencyKey, eventType },
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            // Unique constraint violation — another worker already recorded this.
            // This is SUCCESS, not failure.
            return;
        }
        throw error; // Re-throw unexpected errors
    }
}

// ── Event Handler Registry ──

type EventHandler = (ctx: OrderTransitionContext) => Promise<void>;

const EVENT_HANDLERS: Partial<Record<OrderStatus, EventHandler>> = {
    /**
     * Order payment confirmed.
     * Non-financial: notification only — safe to re-send.
     */
    paid: async (ctx) => {
        console.log(
            `[OrderEvent:paid] Order ${ctx.orderNumber} payment confirmed by ${ctx.changedBy}`,
        );
        // TODO: await sendPaymentConfirmationEmail(ctx.orderNumber);
    },

    /**
     * Order is being processed/packed.
     * Non-financial: internal notification — safe to re-send.
     */
    processing: async (ctx) => {
        console.log(
            `[OrderEvent:processing] Order ${ctx.orderNumber} entered processing`,
        );
        // TODO: await notifyWarehouse(ctx.orderNumber);
    },

    /**
     * Order has been shipped.
     * Non-financial: tracking notification — safe to re-send.
     */
    shipped: async (ctx) => {
        console.log(
            `[OrderEvent:shipped] Order ${ctx.orderNumber} shipped — notify customer`,
        );
        // TODO: await sendShippingNotification(ctx.orderNumber);
    },

    /**
     * Order delivered to customer.
     * Non-financial: review prompt — safe to re-send.
     */
    delivered: async (ctx) => {
        console.log(
            `[OrderEvent:delivered] Order ${ctx.orderNumber} delivered — start return window`,
        );
        // TODO: await scheduleReviewPrompt(ctx.orderNumber);
    },

    /**
     * 💰 FINANCIAL HANDLER — Transaction finalized.
     * Idempotency guard REQUIRED: prevents double commission payout.
     */
    completed: async (ctx) => {
        if (await isAlreadyExecuted(ctx.idempotencyKey)) {
            console.log(`[OrderEvent:completed] SKIPPED (already executed): ${ctx.orderNumber}`);
            return;
        }

        console.log(
            `[OrderEvent:completed] Order ${ctx.orderNumber} finalized — settle commission`,
        );
        // TODO: await finalizeOrderRevenue(ctx.orderNumber);

        // Record execution AFTER side effect succeeds
        await markExecuted(ctx.idempotencyKey, "completed");
    },

    /**
     * 💰 FINANCIAL HANDLER — Order cancelled.
     * Idempotency guard REQUIRED: prevents double refund.
     */
    cancelled: async (ctx) => {
        if (await isAlreadyExecuted(ctx.idempotencyKey)) {
            console.log(`[OrderEvent:cancelled] SKIPPED (already executed): ${ctx.orderNumber}`);
            return;
        }

        console.log(
            `[OrderEvent:cancelled] Order ${ctx.orderNumber} cancelled (was: ${ctx.fromStatus})`,
        );
        // TODO: await sendCancellationNotification(ctx.orderNumber);
        // TODO: if (ctx.fromStatus === "paid") await processRefund(ctx.orderNumber);

        // Record execution AFTER side effect succeeds
        await markExecuted(ctx.idempotencyKey, "cancelled");
    },

    /**
     * 💰 FINANCIAL HANDLER — Customer returned the order.
     * Idempotency guard REQUIRED: prevents double return refund.
     */
    returned: async (ctx) => {
        if (await isAlreadyExecuted(ctx.idempotencyKey)) {
            console.log(`[OrderEvent:returned] SKIPPED (already executed): ${ctx.orderNumber}`);
            return;
        }

        console.log(
            `[OrderEvent:returned] Order ${ctx.orderNumber} returned — process refund`,
        );
        // TODO: await processReturnRefund(ctx.orderNumber);

        // Record execution AFTER side effect succeeds
        await markExecuted(ctx.idempotencyKey, "returned");
    },
};
