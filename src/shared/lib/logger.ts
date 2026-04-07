/**
 * Structured Logger — Phase 7.8
 *
 * Centralized logging abstraction for the entire application.
 * Replaces raw `console.log/warn/error(JSON.stringify(...))` calls
 * with a typed, level-aware, trace-correlated, PII-safe logger.
 *
 * Design decisions:
 *   → JSON output by default (structured for log aggregators)
 *   → Request-scoped traceId via AsyncLocalStorage (zero-cost propagation)
 *   → No external dependencies (production-safe, zero install)
 *   → Level filtering via LOG_LEVEL env var
 *   → Scope prefix for easy filtering (e.g., "coupon", "order", "settings")
 *   → PII masking: emails, phones, names auto-scrubbed before serialization
 *
 * Usage:
 *   import { logger } from "@/shared/lib/logger";
 *
 *   logger.info("order", "ORDER_CREATED", { orderId, total });
 *   logger.warn("settings", "CORRUPTED_VALUE", { key });
 *   logger.error("coupon", "CLAIM_FAILED", { code, userId });
 *
 * Trace ID:
 *   logger.withTraceId("abc123", () => {
 *     // All logger calls inside this callback will include traceId: "abc123"
 *     logger.info("order", "PROCESSING", { ... });
 *   });
 */

import { AsyncLocalStorage } from "node:async_hooks";

// ══════════════════════════════════════════════════════════════
// CONFIGURATION
// ══════════════════════════════════════════════════════════════

type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

const CONFIGURED_LEVEL: LogLevel =
    (process.env.LOG_LEVEL as LogLevel) || "info";

function shouldLog(level: LogLevel): boolean {
    return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[CONFIGURED_LEVEL];
}

// ══════════════════════════════════════════════════════════════
// TRACE ID — AsyncLocalStorage for zero-cost propagation
// ══════════════════════════════════════════════════════════════

type TraceContext = {
    traceId: string;
    userId?: string;
};

const traceStorage = new AsyncLocalStorage<TraceContext>();

/** Generate a short trace ID (8 chars) */
function generateTraceId(): string {
    return Math.random().toString(36).slice(2, 10);
}

/** Get current trace context (from AsyncLocalStorage) */
function getTraceContext(): TraceContext | undefined {
    return traceStorage.getStore();
}

// ══════════════════════════════════════════════════════════════
// PII MASKING — Automatic scrubbing of sensitive data
// ══════════════════════════════════════════════════════════════

/** Keys whose values should always be masked */
const PII_KEYS = new Set(["email", "phone", "name", "customerName", "password"]);

/** Patterns that look like PII regardless of key name */
const EMAIL_PATTERN = /^[^@]+@[^@]+\.[^@]+$/;
const PHONE_PATTERN = /^\+?\d{8,15}$/;

function maskValue(value: string): string {
    if (value.length <= 4) return "****";
    return value.slice(0, 2) + "***" + value.slice(-2);
}

function maskPII(data: Record<string, unknown>, depth = 0): Record<string, unknown> {
    if (depth > 5) return data; // Guard against circular / deeply nested
    const masked: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
        if (typeof value === "string") {
            if (PII_KEYS.has(key) || EMAIL_PATTERN.test(value) || PHONE_PATTERN.test(value)) {
                masked[key] = maskValue(value);
                continue;
            }
            masked[key] = value;
        } else if (Array.isArray(value)) {
            masked[key] = value.map((item) =>
                item && typeof item === "object" && !Array.isArray(item)
                    ? maskPII(item as Record<string, unknown>, depth + 1)
                    : item
            );
        } else if (value && typeof value === "object") {
            masked[key] = maskPII(value as Record<string, unknown>, depth + 1);
        } else {
            masked[key] = value;
        }
    }
    return masked;
}

// ══════════════════════════════════════════════════════════════
// LOG ENTRY — Structured JSON output
// ══════════════════════════════════════════════════════════════

type LogEntry = {
    level: LogLevel;
    scope: string;
    event: string;
    traceId?: string;
    userId?: string;
    ts: string;
    data?: Record<string, unknown>;
};

function formatEntry(
    level: LogLevel,
    scope: string,
    event: string,
    data?: Record<string, unknown>
): string {
    const trace = getTraceContext();
    const entry: LogEntry = {
        level,
        scope,
        event,
        traceId: trace?.traceId,
        userId: trace?.userId ?? (data?.userId as string | undefined),
        ts: new Date().toISOString(),
    };

    // Include data fields (PII-masked), exclude userId (already top-level)
    if (data) {
        const { userId: _, ...rest } = data;
        if (Object.keys(rest).length > 0) {
            entry.data = maskPII(rest);
        }
    }

    return JSON.stringify(entry);
}

// ══════════════════════════════════════════════════════════════
// PUBLIC API
// ══════════════════════════════════════════════════════════════

export const logger = {
    /**
     * Debug level — verbose development info.
     * Filtered out by default (LOG_LEVEL=debug to enable).
     */
    debug(scope: string, event: string, data?: Record<string, unknown>): void {
        if (!shouldLog("debug")) return;
        console.debug(formatEntry("debug", scope, event, data));
    },

    /**
     * Info level — successful operations, state transitions.
     * Default production level.
     */
    info(scope: string, event: string, data?: Record<string, unknown>): void {
        if (!shouldLog("info")) return;
        console.info(formatEntry("info", scope, event, data));
    },

    /**
     * Warn level — recoverable issues (self-healing, fallbacks).
     */
    warn(scope: string, event: string, data?: Record<string, unknown>): void {
        if (!shouldLog("warn")) return;
        console.warn(formatEntry("warn", scope, event, data));
    },

    /**
     * Error level — failures that need attention.
     */
    error(scope: string, event: string, data?: Record<string, unknown>): void {
        if (!shouldLog("error")) return;
        console.error(formatEntry("error", scope, event, data));
    },

    /**
     * Run a callback with a trace context.
     * All logger calls inside will automatically include the traceId.
     *
     * @example
     * ```ts
     * await logger.withTraceId(traceId, async () => {
     *   logger.info("order", "PROCESSING", { orderId });
     *   // → { traceId: "abc123", scope: "order", event: "PROCESSING", ... }
     * });
     * ```
     */
    withTraceId<T>(
        traceId: string,
        fn: () => T,
        userId?: string
    ): T {
        return traceStorage.run({ traceId, userId }, fn);
    },

    /**
     * Generate a new trace ID. Use at request boundary.
     */
    generateTraceId,
};
