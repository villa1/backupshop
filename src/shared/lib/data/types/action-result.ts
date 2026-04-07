// ══════════════════════════════════════════════════════════════
// ActionResult — Uniform Server Action Response Contract
// ══════════════════════════════════════════════════════════════
// DOCTRINE D3: Every layer enforces its own contract.
// All server actions MUST return this shape. No exceptions.
//
// Phase 5: Added ErrorType classification for observability.
//
// Usage:
//   export async function myAction(...): Promise<ActionResult<MyData>> { ... }

/**
 * Error classification — enables structured log filtering,
 * monitoring dashboards, and targeted alerting.
 *
 *   VALIDATION → user input error (expected, non-alerting)
 *   DOMAIN     → business rule violation (expected, log for analysis)
 *   INFRA      → database/network/system error (unexpected, ALERT)
 *   AUTH       → unauthorized / forbidden (suspicious, ALERT on pattern)
 */
export type ErrorType = "VALIDATION" | "DOMAIN" | "INFRA" | "AUTH";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; errorType?: ErrorType };

/** Shorthand for actions that don't return data (delete, toggle, etc.) */
export type ActionStatus = ActionResult<void>;
