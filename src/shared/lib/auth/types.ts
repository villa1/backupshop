import type { RoleName } from "@/shared/lib/constants/roles";

/**
 * RBAC v3.2 — UserRole is now derived from the ROLES constant.
 * 4 roles: "super_admin" | "admin" | "writer" | "user"
 */
export type UserRole = RoleName;

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
}

export interface AuthContext {
  user: AuthUser | null;
  isLoading: boolean;
  login: (_email: string, _password: string) => Promise<void>;
  logout: () => void;
  signInWithGoogle: () => Promise<void>;
  isAuthenticated: boolean;
  isGoogleEnabled: boolean;
}
