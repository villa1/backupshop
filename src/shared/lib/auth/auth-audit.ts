import "server-only";

// ══════════════════════════════════════════════════════════
// Auth Audit Logger
// ══════════════════════════════════════════════════════════
// Structured logging for all auth events.
// Currently logs to server console (structured JSON).
// Production upgrade: pipe to external logging service (Axiom, Datadog, etc.)

export type AuthEvent =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED_INVALID_CREDENTIALS"
  | "LOGIN_FAILED_USER_NOT_FOUND"
  | "LOGIN_FAILED_NO_PASSWORD"
  | "LOGIN_RATE_LIMITED"
  | "ROLE_RESOLVED"
  | "ROLE_UNKNOWN_FALLBACK"
  | "ROLE_ENV_OVERRIDE"
  | "SESSION_CREATED"
  | "LOGOUT";

interface AuthAuditEntry {
  event: AuthEvent;
  email?: string;
  role?: string;
  dbRole?: string;
  resolvedRole?: string;
  ip?: string;
  userAgent?: string;
  timestamp: string;
  detail?: string;
}

/**
 * Log an auth event with structured data.
 *
 * In development: console.log with color.
 * In production: structured JSON for log aggregation.
 */
export function authAudit(
  event: AuthEvent,
  data: Omit<AuthAuditEntry, "event" | "timestamp"> = {}
): void {
  const entry: AuthAuditEntry = {
    event,
    timestamp: new Date().toISOString(),
    ...data,
  };

  // Mask email for privacy in logs (show first char + domain)
  if (entry.email) {
    const [local, domain] = entry.email.split("@");
    entry.email = local
      ? `${local[0]}${"*".repeat(Math.max(local.length - 1, 0))}@${domain}`
      : entry.email;
  }

  const isDev = process.env.NODE_ENV === "development";
  const isSecurity = event.includes("FAILED") || event.includes("RATE_LIMITED") || event.includes("UNKNOWN");

  if (isDev) {
    const prefix = isSecurity ? "🔴 AUTH" : "🟢 AUTH";
    console.log(`${prefix} [${entry.event}]`, JSON.stringify(entry, null, 2));
  } else {
    // Production: single-line JSON for log aggregation
    console.log(JSON.stringify({ _type: "auth_audit", ...entry }));
  }
}
