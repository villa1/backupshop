# 🤝 Contributing Guide — BMJ Plant Store

**Framework:** Next.js 16.1.6 (App Router + `cacheComponents`)  
**Last Updated:** 5 April 2026  

> **Read [ARCHITECTURE.md](./ARCHITECTURE.md) first** — it explains the "why" behind these rules.

---

## PR Review Requirements

Every Pull Request is reviewed against these mandatory checks. PRs will be **rejected** if any rule is violated.

### 🔴 Automatic Rejection (Hard Rules)

| # | Rule | Check |
|:-:|------|-------|
| 1 | No `export const dynamic` anywhere | `grep -r "export const dynamic" src/` must return 0 |
| 2 | No `export const revalidate` anywhere | `grep -r "export const revalidate" src/` must return 0 |
| 3 | No `new Date()` / `Date.now()` in Server Component render path | Wrap in `'use cache'` or pass as prop |
| 4 | No `unstable_cache()` | Use `'use cache'` directive instead |
| 5 | Every `cacheTag("X")` has an `invalidate("X", ...)` counterpart | Audit with: `grep -r "cacheTag\|invalidate" src/` |
| 6 | Every `invalidate("X", ...)` has a `cacheTag("X")` | Same audit — no orphan invalidations |
| 7 | No `'use cache'` on user-scoped data | Cart, wishlist, orders, addresses must stay dynamic |
| 8 | `searchParams` / `params` use `Promise<T>` + `await` | Sync access is forbidden in Next.js 16 |

### 🟡 Soft Rules (Warned, not blocked)

| # | Rule | Guidance |
|:-:|------|---------|
| 9 | New cached functions include `logCacheMiss()` | Import from `@/shared/lib/cache-debug` |
| 10 | New mutation actions use `invalidate()` | Import from `@/shared/lib/cache-debug` |
| 11 | Comments explain cache boundary decisions | Especially for PPR vs Static choices |

---

## Adding a New Cached Data Fetcher

Follow this exact sequence:

### Step 1: Create the DAL function

```ts
// src/shared/lib/data/your-domain.ts
import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { cacheTag, cacheLife } from "next/cache";
import { logCacheMiss } from "@/shared/lib/cache-debug";

export async function getCachedYourDomain() {
  "use cache";
  cacheTag("your-domain");
  cacheLife("hours");         // Choose: "minutes" | "hours" | "days"
  logCacheMiss("your-domain");

  return prisma.yourModel.findMany({ ... });
}
```

### Step 2: Add invalidation in the mutation action

```ts
// src/shared/lib/actions/your-domain-actions.ts
"use server";

import { invalidate } from "@/shared/lib/cache-debug";

export async function updateYourDomain(data: unknown) {
  // ... auth + validate + mutate ...

  invalidate("your-domain", "updateYourDomain");
  return { success: true };
}
```

### Step 3: Verify pairing

```bash
# Both commands must show matching tags
grep -r 'cacheTag("your-domain")' src/
grep -r 'invalidate("your-domain"' src/
```

---

## Adding a New Server Action (Mutation)

### Checklist

- [ ] `"use server"` at top of file
- [ ] Auth check first (`getCurrentUser()` or `requireAdmin()`)
- [ ] Input validation via Zod schema
- [ ] Mutation via DAL function (never raw Prisma in action file)
- [ ] `logCacheInvalidation()` before `revalidateTag()` (if invalidating)
- [ ] `invalidate()` call if invalidating cache (never direct `revalidateTag()`)
- [ ] Return typed `ActionState` result

---

## Adding a New Server Component Page

### Checklist

- [ ] No `export const dynamic` or `export const revalidate`
- [ ] No `new Date()` / `Date.now()` / `Math.random()` in render body
- [ ] `searchParams` typed as `Promise<T>` + `await` access
- [ ] `params` typed as `Promise<T>` + `await` access
- [ ] If auth needed: use `getCurrentUser()` (auto-creates dynamic boundary)
- [ ] If time needed: use `getCachedNowMs()` or similar cached wrapper
- [ ] If data needed: call DAL functions (cached or dynamic as appropriate)

---

## User-Scoped Data — Forbidden Cache Zone

The following DAL files have guardrail comments and **must never use `'use cache'`**:

| File | Reason |
|------|--------|
| `src/shared/lib/data/cart.ts` | Per-user, mutation-heavy |
| `src/shared/lib/data/wishlist.ts` | Per-user, frequently toggled |
| `src/shared/lib/data/orders.ts` | Per-user, status changes |
| `src/shared/lib/data/addresses.ts` | Per-user, small dataset |

**Why:** Caching user-specific data risks serving User A's data to User B. The cache key includes function arguments but NOT the cookie/session — so all users would share the same cached result.

---

## Naming Conventions

### Cache Tags

```
Domain data:    cacheTag("products"), cacheTag("articles")
Granular keys:  cacheTag("page-content-homepage")
Compound tags:  cacheTag("reviews", "testimonials")   ← "reviews" includes testimonials
Ephemeral:      NO tag — use cacheLife() only
```

### Server Action Files

```
{domain}-actions.ts          → user-facing mutations
{domain}-admin-actions.ts    → admin-only mutations
```

### DAL Files

```
src/shared/lib/data/{domain}.ts    → reads + writes to DB
```

---

## Linting & Enforcement (Planned)

These are planned for future implementation:

| Rule | Status | Description |
|------|:------:|-------------|
| Forbid `Date.now()` in Server Components | 🔜 Planned | ESLint custom rule |
| Enforce `cacheTag` ↔ `revalidateTag` pairing | 🔜 Planned | CI check script |
| Forbid `export const dynamic` | 🔜 Planned | ESLint `no-restricted-exports` |
| Forbid `'use cache'` in user-scoped DAL | 🔜 Planned | ESLint per-directory config |

Until these are automated, enforcement is via **code review**.

---

## Quick Reference: What Goes Where

```
Need to fetch public data?     → DAL with 'use cache' + cacheTag
Need to fetch user data?       → DAL without cache (dynamic)
Need to mutate data?           → Server Action + revalidateTag
Need current time?             → getCachedNowMs() (ephemeral cache)
Need auth check?               → getCurrentUser() (auto-dynamic)
Need admin check?              → requireAdmin() (auto-dynamic)
Need to log cache behavior?    → DEBUG_CACHE=true in .env
```

---

*Questions? Check [ARCHITECTURE.md](./ARCHITECTURE.md) for the full technical deep-dive.*
