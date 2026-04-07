// src/shared/lib/constants/roles.ts
// RBAC v3.2 — String-based roles (no Role table, no integer IDs)

/**
 * Role constants — SINGLE SOURCE OF TRUTH
 *
 * DB stores: role (String) on User model
 * JWT stores: role (String)
 * Code uses: ROLES for auth comparison
 */

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  WRITER: "writer",
  USER: "user",
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

// Legacy compatibility — maps old ROLE_IDS pattern to string roles
// TODO: Remove after all consumers are migrated
export const ROLE_IDS = {
  ADMIN: "admin", // was: 1
  WRITER: "writer", // was: 2
  USER: "user", // was: 5
} as const;

export const ROLE_NAMES = ROLES;

/** Set of valid role strings — for O(1) runtime validation */
const VALID_ROLES = new Set<string>(Object.values(ROLES));

/** Check if a string is a valid RBAC v3.2 role */
export function isValidRole(role: string): role is RoleName {
  return VALID_ROLES.has(role);
}

/**
 * Validate and coerce a role string at runtime.
 * Returns the role if valid, otherwise returns fallback and logs a warning.
 *
 * This catches:
 * - DB corruption (role field set to garbage)
 * - API injection (role passed from untrusted source)
 * - Migration artifacts (old integer-based role IDs)
 */
export function validateRole(
  role: string | null | undefined,
  context?: string
): RoleName {
  if (!role) return ROLES.USER;

  if (isValidRole(role)) return role;

  // Unknown role — log warning, fallback to USER
  console.warn(
    `[RBAC] Unknown role "${role}" encountered${context ? ` in ${context}` : ""}. ` +
    `Valid roles: ${[...VALID_ROLES].join(", ")}. Falling back to "${ROLES.USER}".`
  );
  return ROLES.USER;
}

/** Check if role has admin-level access */
export function isAdminRole(role: string): boolean {
  return role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
}

/** Check if role has writer-level access */
export function isWriterRole(role: string): boolean {
  return role === ROLES.WRITER || isAdminRole(role);
}

/** Check if role is internal staff (non-user) */
export function isStaffRole(role: string): boolean {
  return role !== ROLES.USER;
}

/** Super admin env check */
export function isSuperAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  const superAdmins = (process.env.AUTH_SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return superAdmins.includes(email.toLowerCase());
}
