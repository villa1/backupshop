# 🏗️ BMJ Plant Store — Architecture Guide

**Framework:** Next.js 16.1.6 (App Router + `cacheComponents`)  
**Last Updated:** 5 April 2026  

---

## Table of Contents

1. [Execution Model](#execution-model)
2. [Cache System](#cache-system)
3. [Cache Boundaries Map](#cache-boundaries-map)
4. [Cache Consistency Model](#cache-consistency-model)
5. [Centralized Invalidation](#centralized-invalidation)
6. [`getCachedNowMs()` Usage Rules](#getcachednowms-usage-rules)
7. [Non-Goals](#non-goals)
8. [Enforcement Strategy](#enforcement-strategy)
9. [Common Failure Modes & Diagnosis](#common-failure-modes--diagnosis)
10. [Observability](#observability)

---

## Execution Model

This project uses **Next.js 16 with `cacheComponents: true`** — a fundamentally different execution model from Next.js 14/15.

### Core Principle

```
Server Components MUST be deterministic.
Same input → same output. Always.
Side-effects (time, random, cookies) MUST be wrapped in boundaries.
```

### How Rendering is Determined

Next.js 16 determines rendering **automatically** based on which APIs your code calls:

| API Called | Rendering | Result |
|-----------|-----------|--------|
| None (pure data) | ● Static | HTML at build time, served from CDN |
| `cookies()` / `headers()` | ◐ PPR | Static shell + dynamic stream |
| `searchParams` / `params` (await) | ◐ PPR | Static shell + dynamic stream |
| Inside `'use cache'` | ● Static | Cached with TTL + tag invalidation |

**Never use `export const dynamic` or `export const revalidate`.** They are forbidden under `cacheComponents`.

---

## Cache System

### How `'use cache'` Works

```
Request → Check cache (key = function + args)
├── HIT  → Return stored value (skip DB query, zero latency)
└── MISS → Execute function body → Store result → Return
```

### Tag Registry (Complete)

| Tag | DAL File | TTL | Invalidated By |
|-----|----------|-----|----------------|
| `"products"` | `products.ts` | 1h | Product CRUD in `products.ts` |
| `"articles"` | `articles.ts` | 24h | `article-admin-actions.ts` |
| `"staff"` | `staff-profiles.ts` | 15m | `staff-actions.ts` |
| `"reviews"` (includes testimonials) | `reviews.ts` | 15m | `review-actions.ts`, `review-admin-actions.ts` |
| `"page-content-${key}"` | `page-content.ts` | 15m | `page-content-actions.ts` |
| `"categories"` | `categories.ts` | 24h | `/api/revalidate` webhook |
| `"portfolios"` | `portfolios.ts` | 24h | `/api/revalidate` webhook |

### Pairing Rule (STRICT)

```
EVERY cacheTag("X") MUST have an invalidate("X", ...) counterpart.
EVERY invalidate("X", ...) MUST have a cacheTag("X") counterpart.

Orphan cacheTag  = cache that can never be invalidated → STALE DATA BUG
Orphan invalidate = no-op code → MISLEADING, must be removed
```

### What is NOT Cached (and Why)

| Domain | Reason |
|--------|--------|
| Cart | Per-user, mutation-heavy, needs real-time stock |
| Wishlist | Per-user, frequently toggled |
| Orders | Per-user, status changes |
| Addresses | Per-user, small dataset |

These domains use `getCurrentUser()` → `cookies()` → always dynamic. **Never add `'use cache'` to them.**

---

## Cache Boundaries Map

```
STATIC (● — Fully cached, served from CDN)
├── /                      Homepage
├── /product               Product listing
└── /portfolio             Portfolio gallery

PPR (◐ — Static shell + dynamic stream)
├── /product/[slug]        Auth check for reviews section
├── /knowledge/[slug]      Preview mode via searchParams
├── /auth/reset-password   Token via searchParams
└── /portfolio/[id]        Auth check

DYNAMIC (ƒ — Server-rendered on demand)
├── /dashboard/*           Auth-gated (cookies)
├── /admin/*               Auth-gated (cookies)
└── /writer/*              Auth-gated (cookies)
```

**Rule:** Boundary is determined by `cookies()` / `headers()` / `searchParams` usage — not by config exports.

---

## Cache Consistency Model

### What We Use

| Mechanism | Purpose |
|-----------|---------|
| **Event-based invalidation** (`revalidateTag`) | Immediate cache clear on mutation |
| **Time-based fallback** (`cacheLife` TTL) | Auto-expire if invalidation missed |

### Guarantee

> **Eventual consistency** — not strong consistency.

### Implications

- Data may be stale within the TTL window **only if** invalidation fails (network error, bug)
- Under normal operation, data refreshes immediately after admin saves
- System is optimized for **performance over strict real-time accuracy**
- For mission-critical freshness (cart total, stock check), data is fetched **dynamically** (no cache)

### Decision Flow

```
Is the data mission-critical (money, stock, auth)?
├── YES → Fetch dynamically (no cache). Cart, orders, payments.
└── NO → Is the data public/shared?
    ├── YES → Cache with 'use cache' + cacheTag + cacheLife
    │   ├── Has mutation trigger? → Add revalidateTag in action
    │   └── No mutation? → cacheLife only (ephemeral)
    └── NO (per-user) → Fetch dynamically. Never cache.
```

---

## Non-Goals

These are patterns we **intentionally do NOT support**. Do not attempt them.

| Pattern | Why Excluded |
|---------|-------------|
| ❌ Caching user-scoped data (cart, wishlist, orders, addresses) | Risk of cross-user data leakage |
| ❌ `export const dynamic = "force-dynamic"` | Forbidden under `cacheComponents` |
| ❌ `export const revalidate = N` | Replaced by `cacheLife()` inside `'use cache'` |
| ❌ Client-side data fetching for core domain data | Server Components handle all data |
| ❌ `unstable_cache()` | Deprecated — use `'use cache'` directive |
| ❌ Mixing Next.js 14/15 caching patterns | Incompatible execution model |
| ❌ `cacheTag()` without `revalidateTag()` counterpart | Creates unrecoverable stale cache |
| ❌ `new Date()` / `Date.now()` in Server Component render path | Non-deterministic — wrap in `'use cache'` or pass as prop |

**Reason:** To maintain strict determinism and avoid hidden data inconsistency.

---

## Centralized Invalidation

**Never call `revalidateTag()` directly.** Use the centralized `invalidate()` function from `@/shared/lib/cache-debug`:

```ts
import { invalidate } from "@/shared/lib/cache-debug";

// In a Server Action:
invalidate("products", "createProduct");

// This is equivalent to:
//   logCacheInvalidation("products", "createProduct");
//   revalidateTag("products", "max");
```

**Why:** Bundling logging + revalidation into one call eliminates human error (forgetting one or the other).

---

## `getCachedNowMs()` Usage Rules

`getCachedNowMs()` is an ephemeral `'use cache'` wrapper around `Date.now()`. It returns a deterministic timestamp that refreshes every ~1 hour via `cacheLife("hours")`.

### ✅ ALLOWED Use Cases

| Use Case | Why OK |
|----------|--------|
| "New Arrival" badge on product cards | Cosmetic only — off by 1 hour is acceptable |
| "Posted X days ago" on articles | Approximate timing, not business-critical |
| Time-based UI sorting hints | Visual priority, not data integrity |

### ❌ FORBIDDEN Use Cases

| Use Case | Why Forbidden |
|----------|---------------|
| Pricing / discount expiry logic | Stale time → wrong price → business loss |
| Stock availability calculation | Must be real-time → use dynamic fetch |
| Order/payment timeout logic | Financial accuracy required |
| Session/token expiry checks | Security-critical — use `cookies()` |
| Cache TTL decision logic | Circular dependency risk |

### Rule

> `getCachedNowMs()` is for **cosmetic time indicators only**.
> Any business logic depending on accurate current time MUST use a dynamic boundary.

---

## Enforcement Strategy

### Code Review — Hard Rejection Rules

PR will be **rejected** if:

| # | Rule | How to Check |
|:-:|------|-------------|
| 1 | `cacheTag()` added without `invalidate()` counterpart | `grep -rn cacheTag src/` vs `grep -rn invalidate src/` |
| 2 | Direct `revalidateTag()` instead of `invalidate()` | `grep -rn revalidateTag src/shared/lib/actions/` must be 0 |
| 3 | `'use cache'` in user-scoped domain (cart/wishlist/orders/addresses) | Guardrail comments exist in those files |
| 4 | `new Date()` / `Date.now()` in Server Component render path | Must wrap in `'use cache'` or Client Component |
| 5 | `export const dynamic` or `export const revalidate` | `grep -rn "export const dynamic\|export const revalidate" src/` must be 0 |
| 6 | `getCachedNowMs()` used for pricing/stock/payment logic | 	Manual review of call sites |

### ESLint Guards (Planned)

| Rule | Status | Description |
|------|:------:|-------------|
| Forbid `Date.now()` in Server Components | 🔜 Planned | Custom ESLint rule |
| Forbid `'use cache'` in `data/cart.ts`, `data/wishlist.ts`, etc. | 🔜 Planned | Per-directory ESLint override |
| Forbid direct `revalidateTag()` in action files | 🔜 Planned | Enforce use of `invalidate()` |
| Enforce `cacheTag` ↔ `invalidate` pairing | 🔜 Planned | CI check script |

---

## Common Failure Modes & Diagnosis

### 1. Data stale after admin update

```
Symptom:  Admin saves product → storefront still shows old data
Root:     Missing revalidateTag() in the mutation action
```

**Diagnosis:**
1. Check: Does `cacheTag("domain")` exist in the DAL?
2. Check: Does `revalidateTag("domain")` exist in the Server Action?
3. Enable `DEBUG_CACHE=true` → look for `[CACHE INVALIDATE]` log
4. If no invalidation log → the action is missing `revalidateTag()`

---

### 2. Unexpected dynamic rendering (route is ƒ instead of ●)

```
Symptom:  Route expected to be static shows as Dynamic in build output
Root:     Hidden cookies() / headers() usage in render path
```

**Diagnosis:**
1. Check parent layouts — do they call `getCurrentUser()` or `getServerSession()`?
2. Check imported components — do any use `cookies()` or `headers()`?
3. `getCurrentUser()` → `getServerSession()` → `cookies()` — this chain makes entire subtree dynamic

---

### 3. Cache never hit (always MISS)

```
Symptom:  Every request shows [CACHE MISS] in logs
Root:     Function arguments not stable, or 'use cache' missing
```

**Diagnosis:**
1. Is `'use cache'` directive present in the function?
2. Are function arguments stable? (same args = same cache key)
3. Check `cacheLife()` — is TTL too short for your use case?
4. In dev mode: Next.js may disable cache for hot reload. Test with `next build && next start`.

---

### 4. Build error: "Route ... has a non-deterministic expression"

```
Symptom:  Build fails with dynamicIO / cacheComponents error
Root:     new Date(), Date.now(), Math.random() in Server Component render path
```

**Fix:**
- Wrap in `'use cache'` function (captured once, reused)
- Or move to Client Component
- Or pass as prop from a dynamic boundary

---

### 5. Build error: "export const dynamic is not allowed"

```
Symptom:  Build fails when using `export const dynamic = "force-dynamic"`
Root:     This export is forbidden under cacheComponents
```

**Fix:**
- Remove the export entirely
- Dynamic rendering happens automatically when you use `cookies()` / `headers()`
- No manual override needed or allowed

---

## Observability

### Enabling Cache Debug Logs

```bash
# .env (dev only — NEVER in production)
DEBUG_CACHE=true           # Show MISS + INVALIDATE
DEBUG_CACHE_VERBOSE=true   # Also show HIT (very noisy)
```

### Log Format

```
[CACHE MISS][a3f2k9] products (take=12) — executing at 2026-04-05T06:00:00Z
[CACHE INVALIDATE][b7x1m3] products — triggered by createProduct at 2026-04-05T06:01:00Z
[CACHE DURATION][c2d4e6] products — 42ms
[CACHE HIT][d4f8g0] products — served from cache    (verbose only)
```

The `[a3f2k9]` is a per-call correlation ID for tracing.

### Duration Tracking

```ts
// Optional — measure how long a cache-miss fetch takes:
const done = startCacheTimer("products");
const result = await prisma.product.findMany({ ... });
done(); // logs: [CACHE DURATION] products — 42ms
```

### Interpreting Results

| You see | Meaning | Action |
|---------|---------|--------|
| `[CACHE MISS]` on first load | ✅ Normal — cold cache | None |
| `[CACHE MISS]` on every load | ⚠️ Cache not working | Check `'use cache'`, stable args |
| No logs on repeat loads | ✅ Cache HIT | None — working correctly |
| `[CACHE INVALIDATE]` after admin save | ✅ Invalidation working | None |
| No `[CACHE INVALIDATE]` after admin save | 🔴 Missing `invalidate()` | Add to Server Action |
| `[CACHE DURATION]` > 200ms | ⚠️ Slow query | Optimize Prisma query / add index |

### Coverage

All 7 cached DAL functions have `logCacheMiss()`.  
All mutation Server Actions use `invalidate()` (centralized logging + revalidation).

---

*Maintained by Technical Architecture Team — BMJ Plant Store*

---

## Serialization Boundary

### Hard Rule

**Any data returned from DAL to UI MUST be JSON serializable.**

Prisma returns `Decimal` class objects for monetary fields. Next.js 16 App Router
rejects class instances crossing the Server→Client Component boundary. All DAL read
functions MUST pass Decimal fields through the serializer layer before returning.

```
✅ Approved:  DB → Prisma → Serializer → DTO (plain number) → UI
❌ Forbidden: DB → Prisma → UI (direct return of Prisma model)
```

### Serializer Location

All serializers live in `src/shared/lib/serializers/prisma-serializers.ts`:

| Serializer | Converts | Used By |
|-----------|----------|---------|
| `serializeProduct()` | price, compareAtPrice | products.ts |
| `serializeCartItem()` | product.price (nested) | cart.ts, wishlist.ts |
| `serializeOrder()` | total, items[].unitPrice | orders.ts |
| `serializeOrderDetail()` | subtotal, discount, shippingCost, total, items[].unitPrice | orders.ts, admin-stats.ts |
| `serializeCoupon()` | value, minOrderAmount, maxDiscount | coupons.ts |

### Financial Precision Rule

```
💰 Decimal→number conversion is ONLY for display/UI rendering.

Server-side financial calculations (checkout totals, discount math,
coupon validation) MUST use Prisma Decimal BEFORE serialization.

Rule: "Never do math after serialization."
```

| Layer | Type | Math Allowed? |
|-------|------|:------------:|
| DB / Prisma | Decimal | ✅ Yes |
| Business Logic (Server Actions) | Decimal | ✅ Yes |
| Serializer output | number | ❌ Display only |
| Client Component | number | ❌ Display only |

### Forbidden Patterns

```ts
// ❌ JSON roundtrip — silent precision loss, hides bugs:
return JSON.parse(JSON.stringify(product));

// ❌ Number() without null guard — NaN/phantom-zero risk:
price: Number(product.price)

// ❌ Direct Prisma return — Decimal leak:
return prisma.product.findMany({ ... });

// ❌ Math after serialization — rounding errors:
const total = serializedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
// Do this BEFORE serialization, using Prisma Decimal.
```

### Dual Pattern (By Design)

Two patterns coexist for Decimal→number conversion — this is intentional, not inconsistent:

| Pattern | Where | Purpose |
|---------|-------|---------|
| `serializeProduct()` etc. | DAL return to UI | Boundary crossing — Server→Client safety |
| Inline `Number()` | DAL internal logic (e.g. `coupons.ts`) | Server-side computation that never leaves the server |

**Rule:** If data crosses the Server→Client boundary, use a serializer. If data stays on the server for computation, inline `Number()` is acceptable.

### Dev-Only Enforcement

Every serializer function automatically calls `assertSerializable()` in development mode.
If any Decimal survives serialization, the app crashes immediately with an exact path:

```
❌ [SERIALIZER LEAK] Prisma Decimal found at "serializeProduct.compareAtPrice"
```

This is a **self-policing system** — no dev awareness required, zero production overhead.

For custom return shapes not covered by existing serializers:

```ts
import { assertSerializable } from "@/shared/lib/serializers/prisma-serializers";

const result = customQuery();
assertSerializable(result); // dev-only: throws if any Decimal leaks
return result;
```

---

## Semantic HTML Governance

> Added: Phase 2 Semantic Refactor (April 2026)

### Hard Rules (Non-Negotiable)

1. **One `<h1>` Per Page** — every page has exactly one `<h1>`. heading levels never skip (h1 → h2 → h3, never h1 → h3).
2. **Clickable = `<button>` or `<a>`** — `<div onClick>` is banned. `<a>` for navigation, `<button>` for actions.
3. **Form Semantics** — user input groups wrapped in `<form>`. Radio/checkbox groups inside `<fieldset>` + `<legend>`.
4. **List Semantics** — repeated items of same type use `<ul>` → `<li>`. Content within `<li>` can be `<article>` if independently meaningful.
5. **Supplementary Content** — sidebar/summary info uses `<aside>`, not bare `<div>`.
6. **Single Semantic Owner** — each semantic tag has exactly ONE component owner. Parent NEVER duplicates what child already owns (no `<article>` wrapping `<article>`).

### Archetype Contracts

| Archetype | Pattern | Pages |
|-----------|---------|-------|
| Marketing | `<main>` → `<section>`×N (each with `<h2>`) | Homepage |
| Listing | `<main>` → `<aside>` + `<section>` → `<ul>` → `<article>` | Product List, Wishlist |
| Detail | `<main>` → `<article>` → `<section>`×N | PDP, Order Detail |
| Transaction | `<main>` → `<form>` → `<fieldset>`×N + `<aside>` | Checkout |
| Account | `<aside><nav>` + `<main>` → `<section>`×N | Dashboard |

### Component Ownership Reference

| Component | Owns | Tag |
|-----------|------|-----|
| ProductCard | YES | `<article>` |
| CheckoutContent | YES | `<form>` |
| AddressSelector | YES | `<FormSection>` → `<fieldset>` |
| ShippingSelector | YES | `<FormSection>` → `<fieldset>` |
| PaymentMethodSelector | YES | `<FormSection>` → `<fieldset>` |
| CheckoutSummary | YES | `<aside>` |
| OrderCard | YES | `<article>` |
| ShopSidebar | YES | `<aside>` |
| Sidebar (dashboard) | YES | `<aside>` + `<nav>` |
| ExcellenceSection | YES | `<section>` |

### Enforcement System (Phase 3-4)

Three automated layers prevent semantic regressions:

**Layer 1 — ESLint (Static Analysis)**
- `jsx-a11y/no-static-element-interactions: error` → bans `<div onClick>`
- `jsx-a11y/click-events-have-key-events: error` → requires keyboard handlers
- `jsx-a11y/heading-has-content: error` → no empty headings
- `jsx-a11y/alt-text: error` → images must have alt
- `no-restricted-syntax` → raw `<fieldset>` warns, use `<FormSection>` instead

**Layer 2 — Runtime Validator (`assertSemanticDOM`)**
- Runs in dev mode on every route change via `client-layout.tsx`
- Detects: multiple h1, nested form, nested article, missing main, heading skips, unlabeled section
- Default: `console.warn` — set `NEXT_PUBLIC_STRICT_SEMANTIC=true` for hard fail

**Layer 3 — E2E Tests (Playwright + Axe)**
- File: `e2e/semantic-a11y.spec.ts`
- Coverage: homepage, product listing, PDP, knowledge, layanan, overview, checkout, dashboard, wishlist
- Run: `npx playwright test e2e/semantic-a11y.spec.ts`

### FormSection Abstraction

New radio/checkbox/input groups **MUST** use `<FormSection>` from `@/shared/components/semantic/FormSection`. Raw `<fieldset>` triggers ESLint error. No exceptions — all checkout selectors (Address, Shipping, Payment) use FormSection.
