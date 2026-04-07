import "server-only";
import { prisma, type TransactionClient } from "@/shared/lib/prisma";

// ══════════════════════════════════════════════════════════════
// Audit Log DAL — Phase 5
// ══════════════════════════════════════════════════════════════
// INVARIANT: createAuditEntryTx() MUST be called within a
//   $transaction alongside the write operation it is logging.
//   This ensures audit logs are NEVER orphaned or missing.
//
// Read functions use the global prisma client (no tx needed).
// ══════════════════════════════════════════════════════════════

// ── Types ──

export type AuditAction =
    | "article.create"
    | "article.update"
    | "article.publish"
    | "article.unpublish"
    | "article.delete"
    | "article.bulk_publish"
    | "article.bulk_unpublish";

export type AuditEntryInput = {
    action: AuditAction;
    targetType: string;   // "Article", "Product", etc.
    targetId: string;     // Resource ID
    actorId: string;      // User who performed action
    actorRole: string;    // Role at time of action
    metadata?: Record<string, unknown>; // Flexible payload
};

// ── Write: Transaction-Bound ──

/**
 * Create an audit log entry within a transaction.
 * MUST be called in the same $transaction as the write it logs.
 */
export async function createAuditEntryTx(
    tx: TransactionClient,
    data: AuditEntryInput,
) {
    return tx.auditLog.create({
        data: {
            action: data.action,
            targetType: data.targetType,
            targetId: data.targetId,
            actorId: data.actorId,
            actorRole: data.actorRole,
            metadata: data.metadata
                ? (data.metadata as Record<string, string | number | boolean | null>)
                : undefined,
        },
    });
}

// ── Read: Recent Audit Entries (for admin dashboard) ──

export async function getRecentAuditEntries(opts?: { take?: number }) {
    const take = opts?.take ?? 50;

    return prisma.auditLog.findMany({
        take,
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            action: true,
            targetType: true,
            targetId: true,
            actorId: true,
            actorRole: true,
            metadata: true,
            createdAt: true,
        },
    });
}

// ── Read: Audit Log for Specific Article ──

export async function getArticleAuditLog(articleId: string) {
    return prisma.auditLog.findMany({
        where: {
            targetType: "Article",
            targetId: articleId,
        },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            action: true,
            actorId: true,
            actorRole: true,
            metadata: true,
            createdAt: true,
        },
    });
}
