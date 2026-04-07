# Migration Gate Checklist

> **Rule**: Every module merged from a boilerplate or external source MUST pass this checklist before being approved for production. Boilerplate code is untrusted input — treat it accordingly.

---

## 🔐 Auth & Session

- [ ] **No client-side auth** — All credential validation happens server-side (NextAuth `authorize()`, not `localStorage`)
- [ ] **No hardcoded credentials** — No `DEMO_ADMIN`, `DEMO_USER`, test passwords anywhere in source
- [ ] **No demo credentials UI** — Login page has no "Test Credentials" box visible to users
- [ ] **Password hashing** — `bcryptjs.compare()` or equivalent; never plaintext comparison
- [ ] **Session strategy** — JWT or database sessions via NextAuth; never `localStorage`
- [ ] **Session maxAge** — Set to appropriate value (≤7 days for staff, ≤30 days for customers)
- [ ] **Rate limiting** — Login endpoint rate-limited (≤5 attempts per 15min per email)
- [ ] **Audit logging** — All login attempts (success + failure) logged with structured data

## 🎭 RBAC & Roles

- [ ] **Role constants match domain model** — `ROLES` constant has exactly the roles the business needs
- [ ] **Type derives from constant** — `UserRole = RoleName` (not a separate hand-written union)
- [ ] **Runtime validation** — `validateRole()` catches unknown role strings with warning logs
- [ ] **Env override is logged** — `isSuperAdmin()` env override produces an audit trail
- [ ] **Role resolution documented** — Priority chain (env → db → fallback) is in code comments

## 🌍 Environment Variables

- [ ] **Single source of truth** — Each env var has ONE reader, not duplicates across files
- [ ] **`.env.example` matches code** — Every `process.env.X` used in code exists in `.env.example`
- [ ] **No name collisions** — Verify no two env vars serve the same purpose with different names
- [ ] **Secrets are in `.env`** — `NEXTAUTH_SECRET`, DB credentials never committed to repo

## 🧱 Layout & UI Boundaries

- [ ] **Layout ownership defined** — Document which components own their layout shell vs. use parent shell
- [ ] **No double wrapping** — If a component has its own sidebar/header, parent layout must not wrap it again
- [ ] **Rule documented**:
  ```
  RULE: Component with internal sidebar → parent renders full-bleed
        Component without sidebar → parent provides shell (Sidebar + main)
  ```
- [ ] **Mobile nav checked** — Both desktop sidebar and mobile nav render correctly (not duplicated)

## 🔄 Data Flow & Session Lifecycle

- [ ] **SSR/CSR boundary clear** — Server components use `getServerSession()`, client components use `useSession()`/`useAuth()`
- [ ] **No stale JWT** — Role changes in DB reflected on next token refresh (consider `maxAge` impact)
- [ ] **Cache invalidation** — `router.refresh()` called after auth state changes
- [ ] **No localStorage fallback** — Client never falls back to localStorage if session is null

## 🧪 Verification

- [ ] **tsc --noEmit** passes with 0 errors
- [ ] **eslint** passes with 0 errors
- [ ] **next build** exits with code 0
- [ ] **Browser test** — Login flow (wrong password → error, correct password → dashboard)
- [ ] **Server logs** — Audit entries appear for login attempts

---

## When to Use This Checklist

| Trigger | Action |
|---------|--------|
| Copying ANY file from boilerplate | Full checklist |
| Merging auth-related code | Auth + RBAC + Env sections |
| Adding new parallel route slot | Layout section |
| Adding new env var | Env section |
| Before ANY deploy | Full checklist |
