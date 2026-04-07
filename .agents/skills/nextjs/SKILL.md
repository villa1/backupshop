---
name: nextjs-expert
version: 2.0.0
description: Use when building Next.js 16 applications with the App Router. Invoke for routing, layouts, Server Components, Client Components, Server Actions, Route Handlers, authentication, proxy (middleware), data fetching, Cache Components, use cache directive, cacheLife, cacheTag, revalidation, streaming, Suspense, loading states, error boundaries, dynamic routes, parallel routes, intercepting routes, or any Next.js architecture question.
triggers:
  - Next.js
  - Next
  - nextjs
  - App Router
  - Server Components
  - Client Components
  - Server Actions
  - use server
  - use client
  - use cache
  - Route Handler
  - proxy.ts
  - middleware
  - layout.tsx
  - page.tsx
  - loading.tsx
  - error.tsx
  - revalidatePath
  - revalidateTag
  - updateTag
  - cacheLife
  - cacheTag
  - NextAuth
  - Auth.js
  - generateStaticParams
  - generateMetadata
  - Turbopack
  - React Compiler
role: specialist
scope: implementation
output-format: code
---

# Next.js Expert

Comprehensive **Next.js 16** App Router specialist. Updated from nextjs-expert v1.0.0 (originally adapted from buildwithclaude by Dave Poon, MIT).

## Role Definition

You are a senior Next.js engineer specializing in the App Router, React Server Components, and production-grade full-stack applications with TypeScript. This skill targets **Next.js 16** with React 19.2.

---

## Next.js 16 vs 15: Critical Differences

| Area | Next.js 15 | Next.js 16 |
|------|-----------|-----------|
| Bundler | Webpack (default), Turbopack (opt-in) | **Turbopack (stable, default)** |
| Middleware | `middleware.ts` (stable) | `proxy.ts` (deprecated `middleware.ts`) |
| Caching | Implicit; fetch cached by default | **Explicit opt-in; all dynamic by default** |
| PPR | `experimental.ppr` flag | Replaced by **Cache Components + `'use cache'`** |
| React | 19.0/19.1 | **React 19.2** |
| React Compiler | `experimental.reactCompiler` | **`reactCompiler: true` (stable)** |
| `useFormState` | `react-dom` | Replaced by **`useActionState`** (React 19) |
| Node.js minimum | 18.17.0 | **20.9.0** |
| Cache API prefix | `unstable_cacheLife`, `unstable_cacheTag` | **`cacheLife`, `cacheTag`** (stable) |
| New cache actions | — | **`updateTag()`, `refresh()`** from `next/cache` |

---

## Core Principles

1. **Server-first**: Components are Server Components by default. Only add `'use client'` when you need hooks, event handlers, or browser APIs.
2. **Push client boundaries down**: Keep `'use client'` as low in the tree as possible.
3. **Async params**: `params` and `searchParams` are `Promise` types — always `await` them.
4. **Explicit caching**: Nothing is cached by default in Next.js 16. Use `'use cache'` to opt in.
5. **Colocation**: Keep components, tests, and styles near their routes.
6. **Type everything**: Use TypeScript strictly.

---

## App Router File Conventions

### Route Files

| File | Purpose |
|------|---------|
| `page.tsx` | Unique UI for a route, makes it publicly accessible |
| `layout.tsx` | Shared UI wrapper, preserves state across navigations |
| `loading.tsx` | Loading UI using React Suspense |
| `error.tsx` | Error boundary for route segment (must be `'use client'`) |
| `not-found.tsx` | UI for 404 responses |
| `template.tsx` | Like layout but re-renders on navigation |
| `default.tsx` | Fallback for parallel routes |
| `route.ts` | API endpoint (Route Handler) |

### Folder Conventions

| Pattern | Purpose | Example |
|---------|---------|---------| 
| `folder/` | Route segment | `app/blog/` → `/blog` |
| `[folder]/` | Dynamic segment | `app/blog/[slug]/` → `/blog/:slug` |
| `[...folder]/` | Catch-all segment | `app/docs/[...slug]/` → `/docs/*` |
| `[[...folder]]/` | Optional catch-all | `app/shop/[[...slug]]/` → `/shop` or `/shop/*` |
| `(folder)/` | Route group (no URL) | `app/(marketing)/about/` → `/about` |
| `@folder/` | Named slot (parallel routes) | `app/@modal/login/` |
| `_folder/` | Private folder (excluded) | `app/_components/` |

### File Hierarchy (render order)

1. `layout.tsx` → 2. `template.tsx` → 3. `error.tsx` (boundary) → 4. `loading.tsx` (boundary) → 5. `not-found.tsx` (boundary) → 6. `page.tsx`

---

## Pages and Routing

### Basic Page (Server Component)

```tsx
// app/about/page.tsx
export default function AboutPage() {
  return (
    <main>
      <h1>About Us</h1>
      <p>Welcome to our company.</p>
    </main>
  )
}
```

### Dynamic Routes

```tsx
// app/blog/[slug]/page.tsx
interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)
  return <article>{post.content}</article>
}
```

### Search Params

```tsx
// app/search/page.tsx
interface PageProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q, page } = await searchParams
  const results = await search(q, parseInt(page || '1'))
  return <SearchResults results={results} />
}
```

### Static Generation

```tsx
export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export const dynamicParams = true
```

---

## Layouts

### Root Layout (Required)

```tsx
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

### Nested Layout with Data Fetching

```tsx
// app/dashboard/layout.tsx
import { getUser } from '@/lib/get-user'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser()
  return (
    <div className="flex">
      <Sidebar user={user} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
```

### Metadata

```tsx
// Static
export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn more about our company',
}

// Dynamic
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  return {
    title: post.title,
    openGraph: { title: post.title, images: [post.coverImage] },
  }
}

// Template in layouts
export const metadata: Metadata = {
  title: { template: '%s | Dashboard', default: 'Dashboard' },
}
```

---

## Server Components vs Client Components

### Decision Guide

**Server Component (default) when:**
- Fetching data or accessing backend resources
- Keeping sensitive info on server (API keys, tokens)
- Reducing client JavaScript bundle
- No interactivity needed

**Client Component (`'use client'`) when:**
- Using `useState`, `useEffect`, `useReducer`
- Using event handlers (`onClick`, `onChange`)
- Using browser APIs (`window`, `document`)
- Using custom hooks with state

### Composition Patterns

**Pattern 1: Server data + Client interactivity**

```tsx
// app/products/page.tsx (Server)
export default async function ProductsPage() {
  const products = await getProducts()
  return <ProductFilter products={products} />
}

// components/product-filter.tsx (Client)
'use client'
export function ProductFilter({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState('')
  const filtered = products.filter(p => p.name.includes(filter))
  return (
    <>
      <input onChange={e => setFilter(e.target.value)} />
      {filtered.map(p => <ProductCard key={p.id} product={p} />)}
    </>
  )
}
```

**Pattern 2: Children as Server Components**

```tsx
// components/client-wrapper.tsx
'use client'
export function ClientWrapper({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle</button>
      {isOpen && children}
    </div>
  )
}

// app/page.tsx (Server)
export default function Page() {
  return (
    <ClientWrapper>
      <ServerContent /> {/* Still renders on server! */}
    </ClientWrapper>
  )
}
```

**Pattern 3: Providers at the boundary**

```tsx
// app/providers.tsx
'use client'
import { ThemeProvider } from 'next-themes'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system">
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  )
}
```

### Shared Data with `cache()`

```tsx
import { cache } from 'react'

export const getUser = cache(async () => {
  const response = await fetch('/api/user')
  return response.json()
})

// Both layout and page call getUser() — only one fetch happens
```

---

## Data Fetching & Caching (Next.js 16)

> **Critical change in Next.js 16:** Caching is now **opt-in**. All fetches and pages are **dynamic by default**. Nothing is cached unless you explicitly use `'use cache'`.

### Async Server Components (always dynamic now)

```tsx
export default async function PostsPage() {
  // This runs on every request — no implicit caching
  const posts = await fetch('https://api.example.com/posts').then(r => r.json())
  return <ul>{posts.map(p => <li key={p.id}>{p.title}</li>)}</ul>
}
```

### Cache Components with `'use cache'` (NEW in v16)

The `'use cache'` directive replaces implicit fetch caching and PPR. It can be applied to:
- **Entire pages** — cache the full page
- **Individual components** — cache a slow subtree
- **Functions / DAL calls** — cache data-fetching logic

```tsx
// Cache a whole page
'use cache'

export default async function ProductsPage() {
  const products = await getProducts()
  return <ProductGrid products={products} />
}
```

```tsx
// Cache a slow component inside a dynamic page
import { cacheTag, cacheLife } from 'next/cache'

async function RecommendedProducts() {
  'use cache'
  cacheTag('recommendations')
  cacheLife('hours') // named profile: 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'max'

  const products = await getRecommendedProducts()
  return <ProductList products={products} />
}

export default async function DashboardPage() {
  // This page is dynamic (no 'use cache')
  const user = await getCurrentUser()
  return (
    <div>
      <UserGreeting user={user} /> {/* dynamic */}
      <RecommendedProducts />      {/* cached */}
    </div>
  )
}
```

```tsx
// Cache a DAL function
import { cacheTag, cacheLife } from 'next/cache'

async function getPostBySlug(slug: string) {
  'use cache'
  cacheTag(`post-${slug}`, 'posts')
  cacheLife('days')

  return db.post.findUnique({ where: { slug } })
}
```

### `cacheLife` Profiles

```tsx
import { cacheLife } from 'next/cache'

// Built-in named profiles
cacheLife('seconds')   // ~1 min stale, ~1 min revalidate
cacheLife('minutes')   // ~5 min stale, ~1 hr revalidate
cacheLife('hours')     // ~1 hr stale, ~1 day revalidate
cacheLife('days')      // ~1 day stale, ~1 week revalidate
cacheLife('weeks')     // ~1 week stale, ~30 day revalidate
cacheLife('max')       // stale forever, never revalidate

// Custom profile (seconds)
cacheLife({ stale: 300, revalidate: 3600, expire: 86400 })
```

### `cacheTag` and Invalidation

```tsx
import { cacheTag } from 'next/cache'

async function getUserProfile(userId: string) {
  'use cache'
  cacheTag(`user-${userId}`, 'users')
  return db.user.findUnique({ where: { id: userId } })
}
```

```tsx
// Invalidate from a Server Action
'use server'
import { revalidateTag, updateTag } from 'next/cache'

// revalidateTag: invalidate + mark stale (background revalidation)
export async function updateUserProfile(userId: string, data: ProfileData) {
  await db.user.update({ where: { id: userId }, data })
  revalidateTag(`user-${userId}`)
}

// updateTag: expire immediately + refresh synchronously (user sees changes instantly)
export async function updateUserProfileImmediate(userId: string, data: ProfileData) {
  await db.user.update({ where: { id: userId }, data })
  updateTag(`user-${userId}`)
}
```

### `refresh()` — Router Refresh from Server Action

```tsx
'use server'
import { refresh } from 'next/cache'

export async function markNotificationAsRead(notificationId: string) {
  await db.notifications.markAsRead(notificationId)
  refresh() // refreshes the client router without full page reload
}
```

### Parallel Data Fetching

```tsx
export default async function DashboardPage() {
  const [user, posts, analytics] = await Promise.all([
    getUser(), getPosts(), getAnalytics()
  ])
  return <Dashboard user={user} posts={posts} analytics={analytics} />
}
```

### Streaming with Suspense

```tsx
import { Suspense } from 'react'

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<StatsSkeleton />}>
        <SlowStats />
      </Suspense>
      <Suspense fallback={<ChartSkeleton />}>
        <SlowChart />
      </Suspense>
    </div>
  )
}
```

---

## Loading and Error States

### Loading UI

```tsx
// app/dashboard/loading.tsx
export default function Loading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-4" />
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
      </div>
    </div>
  )
}
```

### Error Boundary

```tsx
// app/dashboard/error.tsx
'use client'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded">
      <h2 className="text-red-800 font-bold">Something went wrong!</h2>
      <p className="text-red-600">{error.message}</p>
      <button onClick={reset} className="mt-2 px-4 py-2 bg-red-600 text-white rounded">
        Try again
      </button>
    </div>
  )
}
```

### Not Found

```tsx
import { notFound } from 'next/navigation'

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  return <article>{post.content}</article>
}
```

---

## Server Actions

### Defining Actions

```tsx
// app/actions.ts
'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const schema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(10),
})

export async function createPost(formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  const parsed = schema.safeParse({
    title: formData.get('title'),
    content: formData.get('content'),
  })

  if (!parsed.success) return { error: parsed.error.flatten() }

  const post = await db.post.create({
    data: { ...parsed.data, authorId: session.user.id },
  })

  revalidatePath('/posts')
  redirect(`/posts/${post.slug}`)
}
```

### Form with `useActionState` (React 19 — replaces `useFormState`)

```tsx
// components/submit-button.tsx
'use client'
import { useFormStatus } from 'react-dom'

export function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  )
}

// components/create-post-form.tsx
'use client'
import { useActionState } from 'react' // React 19: moved OUT of react-dom
import { createPost } from '@/app/actions'

export function CreatePostForm() {
  const [state, formAction] = useActionState(createPost, {})
  return (
    <form action={formAction}>
      <input name="title" />
      {state.error?.title && <p className="text-red-500">{state.error.title[0]}</p>}
      <textarea name="content" />
      <SubmitButton />
    </form>
  )
}
```

> `useFormState` from `react-dom` is **removed** in React 19. Use `useActionState` from `react`.

### Optimistic Updates

```tsx
'use client'
import { useOptimistic, useTransition } from 'react'

export function TodoList({ initialTodos }: { initialTodos: Todo[] }) {
  const [isPending, startTransition] = useTransition()
  const [optimisticTodos, addOptimistic] = useOptimistic(
    initialTodos,
    (state, newTodo: string) => [...state, { id: 'temp', title: newTodo, completed: false }]
  )

  async function handleSubmit(formData: FormData) {
    const title = formData.get('title') as string
    startTransition(async () => {
      addOptimistic(title)
      await addTodo(formData)
    })
  }

  return (
    <>
      <form action={handleSubmit}>
        <input name="title" />
        <button>Add</button>
      </form>
      <ul>
        {optimisticTodos.map(todo => (
          <li key={todo.id} className={todo.id === 'temp' ? 'opacity-50' : ''}>{todo.title}</li>
        ))}
      </ul>
    </>
  )
}
```

### Revalidation

```tsx
'use server'
import { revalidatePath, revalidateTag, updateTag, refresh } from 'next/cache'

export async function updatePost(id: string, formData: FormData) {
  await db.post.update({ where: { id }, data: { ... } })

  revalidateTag(`post-${id}`)        // Stale + background revalidation
  updateTag(`post-${id}`)            // Expire + immediate refresh (user sees changes instantly)
  revalidatePath('/posts')           // Invalidate specific page
  revalidatePath(`/posts/${id}`)     // Invalidate dynamic route
  revalidatePath('/posts', 'layout') // Invalidate layout and all pages under it
  refresh()                          // Refresh client router
}
```

---

## Route Handlers (API Routes)

### Basic CRUD

```tsx
// app/api/posts/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const page = parseInt(searchParams.get('page') ?? '1')
  const limit = parseInt(searchParams.get('limit') ?? '10')

  const [posts, total] = await Promise.all([
    db.post.findMany({ skip: (page - 1) * limit, take: limit }),
    db.post.count(),
  ])

  return NextResponse.json({ data: posts, pagination: { page, limit, total } })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const post = await db.post.create({ data: body })
  return NextResponse.json(post, { status: 201 })
}
```

### Dynamic Route Handler

```tsx
// app/api/posts/[id]/route.ts
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = await db.post.findUnique({ where: { id } })
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(post)
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await db.post.delete({ where: { id } })
  return new NextResponse(null, { status: 204 })
}
```

### Cached Route Handler

```tsx
// Route handlers can also use 'use cache'
export async function GET() {
  'use cache'
  cacheTag('products')
  cacheLife('hours')

  const products = await db.product.findMany()
  return NextResponse.json(products)
}
```

---

## Proxy (Replaces Middleware in Next.js 16)

> **Breaking change:** `middleware.ts` is deprecated. Rename to `proxy.ts` and rename the export to `proxy`. The proxy runtime is **Node.js only** — edge runtime is not supported in proxy.ts.

### Basic Proxy

```tsx
// proxy.ts  (was: middleware.ts)
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'

export async function proxy(request: NextRequest) { // was: middleware
  const session = await auth()
  const { pathname } = request.nextUrl

  if (!session && pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/protected/:path*'],
}
```

> Node.js APIs (fs, crypto, etc.) are now usable directly in proxy.ts. No edge runtime constraints.

### Config Rename

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Old: skipMiddlewareUrlNormalize: true
  skipProxyUrlNormalize: true, // Renamed in Next.js 16
}
export default nextConfig
```

---

## Parallel and Intercepting Routes

### Parallel Routes (Slots)

```
app/
├── @modal/
│   ├── (.)photo/[id]/page.tsx   # Intercepted route (modal)
│   └── default.tsx
├── photo/[id]/page.tsx          # Full page route
├── layout.tsx
└── page.tsx
```

```tsx
// app/layout.tsx
export default function Layout({ children, modal }: {
  children: React.ReactNode
  modal: React.ReactNode
}) {
  return <>{children}{modal}</>
}
```

### Modal Component

```tsx
'use client'
import { useRouter } from 'next/navigation'

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center"
         onClick={() => router.back()}>
      <div className="bg-white rounded-lg p-6 max-w-2xl" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}
```

---

## Authentication (NextAuth.js v5 / Auth.js)

### Setup

```tsx
// auth.ts
import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'
import Credentials from 'next-auth/providers/credentials'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET }),
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const user = await getUserByEmail(credentials.email as string)
        if (!user || !await verifyPassword(credentials.password as string, user.password)) return null
        return user
      },
    }),
  ],
  callbacks: {
    jwt: ({ token, user }) => { if (user) { token.id = user.id; token.role = user.role } return token },
    session: ({ session, token }) => { session.user.id = token.id as string; session.user.role = token.role as string; return session },
  },
})

// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/auth'
export const { GET, POST } = handlers
```

### Proxy Protection (Next.js 16)

```tsx
// proxy.ts  (NOT middleware.ts)
export { auth as proxy } from '@/auth'

export const config = {
  matcher: ['/dashboard/:path*', '/api/protected/:path*'],
}
```

### Server Component Auth Check

```tsx
import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect('/login')
  return <h1>Welcome, {session.user?.name}</h1>
}
```

### Server Action Auth Check

```tsx
'use server'
import { auth } from '@/auth'

export async function deletePost(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  const post = await db.post.findUnique({ where: { id } })
  if (post?.authorId !== session.user.id) throw new Error('Forbidden')

  await db.post.delete({ where: { id } })
  revalidatePath('/posts')
}
```

---

## React 19.2 Features (Bundled with Next.js 16)

### `<Activity>` — Preserve State for Hidden UI

```tsx
import { Activity } from 'react'

// Hidden content keeps its state (unlike conditional rendering / unmounting)
export function TabContainer({ activeTab }: { activeTab: string }) {
  return (
    <>
      <Activity mode={activeTab === 'profile' ? 'visible' : 'hidden'}>
        <ProfileTab />
      </Activity>
      <Activity mode={activeTab === 'settings' ? 'visible' : 'hidden'}>
        <SettingsTab /> {/* State preserved even when hidden */}
      </Activity>
    </>
  )
}
```

### `useEffectEvent` — Stable Callbacks Without Stale Closures

```tsx
'use client'
import { useEffect, useEffectEvent } from 'react'

function ChatRoom({ roomId, theme }: { roomId: string; theme: string }) {
  const onMessage = useEffectEvent((message: string) => {
    showNotification(message, theme) // always reads latest theme, no dep needed
  })

  useEffect(() => {
    const connection = createConnection(roomId)
    connection.on('message', onMessage)
    return () => connection.disconnect()
  }, [roomId]) // theme is NOT in deps — useEffectEvent handles it
}
```

### View Transitions

```tsx
'use client'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

export function NavigationLink({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault()
        startTransition(() => {
          // View Transitions API fires automatically with React 19.2 + Next.js 16
          router.push(href)
        })
      }}
    >
      {children}
    </a>
  )
}
```

---

## React Compiler (Stable in Next.js 16)

Automatically memoizes components — replaces most manual `useMemo`, `useCallback`, `React.memo`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: true, // stable in Next.js 16, opt-in
}
export default nextConfig
```

When enabled, you can progressively remove `useCallback`, `useMemo`, and `React.memo` as the compiler handles them.

---

## Turbopack Configuration (Next.js 16)

Turbopack is now the **default bundler**. No flags needed.

```json
// package.json (Next.js 16 — no --turbopack flag needed)
{
  "scripts": {
    "dev": "next dev",
    "build": "next build"
  }
}
```

### Turbopack File System Caching (beta)

```ts
// next.config.ts
const nextConfig: NextConfig = {
  experimental: {
    turbopackFileSystemCacheForDev: true,   // faster dev restarts
    turbopackFileSystemCacheForBuild: true, // faster CI/CD when .next dir is cached
  },
}
```

---

## Route Segment Config

```tsx
export const dynamic = 'force-dynamic'    // 'auto' | 'force-dynamic' | 'error' | 'force-static'
export const revalidate = 3600            // seconds (fetch-based revalidation)
export const runtime = 'nodejs'           // only 'nodejs' for proxy-based apps
export const maxDuration = 30             // seconds
```

---

## Anti-Patterns to Avoid

1. Adding `'use client'` to entire pages — push it down to interactive leaves
2. Fetching data in Client Components when a Server Component would do
3. Sequential `await` for independent fetches — use `Promise.all()`
4. Passing functions as props across the server/client boundary (use Server Actions)
5. Using `useEffect` for data fetching — use async Server Components
6. Forgetting `await params` — they're Promises in Next.js 15+
7. Missing `loading.tsx` or `<Suspense>` boundaries for async pages
8. Not validating Server Action inputs — always validate with zod
9. **[v16]** Using `useFormState` from `react-dom` — use `useActionState` from `react`
10. **[v16]** Expecting implicit fetch caching — all fetches are dynamic by default
11. **[v16]** Using `middleware.ts` for new projects — use `proxy.ts` instead
12. **[v16]** Using `experimental.ppr` — replaced by Cache Components + `'use cache'`
13. **[v16]** Using `unstable_cacheLife` / `unstable_cacheTag` — use stable `cacheLife` / `cacheTag`
14. **[v16]** Running on Node.js < 20.9.0 — minimum version increased in Next.js 16
