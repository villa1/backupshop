// ══════════════════════════════════════════════════════
// Dashboard Error Reporter — Pluggable Observability
// ══════════════════════════════════════════════════════
//
// DOCTRINE: Reporter MUST never be null.
// Even without Sentry/Logflare installed, every error
// is captured via the defaultReporter (structured JSON
// console output). This ensures production errors are
// ALWAYS visible in log aggregators (Vercel, CloudWatch, etc).
//
// DEDUP: Identical errors (same scope + section + message)
// are suppressed for 10 seconds to prevent log flood from
// re-render loops or rapid retry cycles.
//
// Integration path (future):
//   import * as Sentry from "@sentry/nextjs";
//   setDashboardErrorReporter((report) => {
//     Sentry.captureException(report.error, {
//       tags: { scope: report.scope, section: report.section },
//       user: report.user,
//     });
//   });

export type DashboardErrorReport = {
  scope: "dashboard-shell" | "dashboard-section";
  section?: string;
  error: Error;
  componentStack?: string;
  timestamp: string;
  url: string;
  user?: {
    id: string;
    role: string;
  };
};

// ── Default reporter — structured JSON log (always-on baseline) ──
// Outputs machine-parseable JSON to stdout/stderr so that log aggregators
// (Vercel Log Drain, CloudWatch, Datadog) can index and alert on it
// even without a dedicated error tracking service installed.
function defaultReporter(report: DashboardErrorReport): void {
  console.error(
    JSON.stringify({
      level: "error",
      scope: report.scope,
      section: report.section ?? null,
      message: report.error.message,
      stack: report.error.stack?.split("\n").slice(0, 5).join("\n"),
      userId: report.user?.id ?? null,
      userRole: report.user?.role ?? null,
      timestamp: report.timestamp,
      url: report.url,
    })
  );
}

// INVARIANT: _reporter is NEVER null — defaultReporter is the floor.
// setDashboardErrorReporter replaces it, not nullifies it.
let _reporter: (report: DashboardErrorReport) => void = defaultReporter;

/**
 * Replace the active reporter. Pass `defaultReporter` is NOT needed —
 * it's the built-in baseline. Use this to wire Sentry, Logflare, etc.
 */
export function setDashboardErrorReporter(
  reporter: (report: DashboardErrorReport) => void
): void {
  _reporter = reporter;
}

// ── Error Dedup — prevents log flood from re-render loops ──
// Key = "scope:section:message", TTL = 10 seconds.
// After TTL, the same error can be reported again (in case it persists).
const DEDUP_TTL_MS = 10_000;
const _recentErrors = new Map<string, number>();

function dedupKey(report: DashboardErrorReport): string {
  return `${report.scope}:${report.section ?? ""}:${report.error.message}`;
}

function isDuplicate(report: DashboardErrorReport): boolean {
  const key = dedupKey(report);
  const lastSeen = _recentErrors.get(key);
  const now = Date.now();

  if (lastSeen && now - lastSeen < DEDUP_TTL_MS) {
    return true; // suppress — same error within TTL window
  }

  _recentErrors.set(key, now);

  // Housekeeping: prune stale entries to prevent memory leak
  // (only when map grows beyond 50 entries — very rare)
  if (_recentErrors.size > 50) {
    for (const [k, ts] of _recentErrors) {
      if (now - ts > DEDUP_TTL_MS) _recentErrors.delete(k);
    }
  }

  return false;
}

/**
 * Report a dashboard error. Always executes — never silently drops.
 * - Dedup: identical errors suppressed for 10s (prevents log flood)
 * - Fail-safe: reporter crashes are caught separately
 */
export function reportDashboardError(report: DashboardErrorReport): void {
  if (isDuplicate(report)) return;

  try {
    _reporter(report);
  } catch (reporterError) {
    // Reporter itself crashed — fallback to raw console so we never go silent
    console.error("[Dashboard:reporter-crash] Reporter threw during error handling:", reporterError);
    console.error("[Dashboard:original-error]", report.error);
  }
}
