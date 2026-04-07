"use client";

// ╔══════════════════════════════════════════════════════════════════╗
// ║  DASHBOARD ENGINE v2.0 — ARCHITECTURE CONTRACT                  ║
// ╠══════════════════════════════════════════════════════════════════╣
// ║                                                                  ║
// ║  🚫 DILARANG dalam file ini:                                     ║
// ║   • useEffect untuk data fetching (gunakan useSafeDataLoader)   ║
// ║   • useState untuk data utama section (data dari hook saja)     ║
// ║   • fetch() langsung tanpa version guard                        ║
// ║   • Membuat mapping terpisah untuk behavior yang sudah ada      ║
// ║     di SECTION_REGISTRY (prefetch, cache, dsb)                  ║
// ║                                                                  ║
// ║  ✅ WAJIB:                                                       ║
// ║   • Data fetching: useSafeDataLoader / WithVisibility           ║
// ║   • Semua section HARUS define staleTime                        ║
// ║   • Section dengan Portal: WAJIB isVisible + auto-close         ║
// ║   • Section dengan side-effect: WAJIB isVisible prop            ║
// ║   • LoadingSpinner HARUS min-h-[40vh] (CLS prevention)         ║
// ║                                                                  ║
// ║  🔐 isVisible CONTRACT (EXECUTION GATE — bukan sekadar UI):     ║
// ║   • isVisible === true  → BOLEH: fetch, subscribe, render       ║
// ║   • isVisible === false → WAJIB: stop side-effects, no network  ║
// ║   • Portal auto-close saat isVisible → false                    ║
// ║   • useSafeDataLoaderWithVisibility respects this automatically ║
// ║                                                                  ║
// ║  📐 Konstanta:                                                   ║
// ║   • maxMounted: 5 (jangan > 6 tanpa architect review)           ║
// ║   • staleTime guideline:                                        ║
// ║     - High volatility (orders, overview): 120_000 (2 min)       ║
// ║     - Medium (inventory, customers, reviews): 300_000 (5 min)   ║
// ║     - Low (articles, team): 600_000 (10 min)                    ║
// ║                                                                  ║
// ║  🔒 Trigger refactor jika file > 2000 LOC                       ║
// ╚══════════════════════════════════════════════════════════════════╝

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useSectionManager } from "@/shared/hooks/use-section-manager";
import { useSafeDataLoader, useSafeDataLoaderWithVisibility } from "@/shared/hooks/use-safe-data-loader";
import { SectionErrorBoundary } from "@/shared/components/views/DashboardErrorBoundary";
import Link from "next/link";
import type { AdminOrderDetail } from "@/shared/lib/data/types/order";
import type { ProductEditData } from "@/shared/lib/data/types/product";
import type { OrderStatus } from "@/shared/lib/constants/order-status";
import { ORDER_STATUS_CONFIG } from "@/shared/lib/constants/order-status";
import {
  fetchDashboardStats,
  fetchTopProducts,
  fetchAdminOrders,
  fetchInventory,
  fetchCustomers,
  fetchOrderDetail,
  updateAdminOrderStatus,
} from "@/shared/lib/actions/admin-actions";
import { formatRupiah } from "@/shared/lib/utils/format";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { OrderSlideOver } from "@/shared/components/admin/OrderSlideOver";
import { ProductFormTabs } from "@/shared/components/admin/ProductFormTabs";
import { fetchProductForEdit } from "@/shared/lib/actions/admin-actions";
import { updateStockAction, deleteProductAction } from "@/shared/lib/actions/product-admin-actions";
import {
  fetchAdminReviews,
  deleteReviewAction,
  toggleReviewVerifiedAction,
} from "@/shared/lib/actions/review-admin-actions";
import {
  fetchStaffProfiles,
  fetchEligibleStaffUsers,
  createStaffProfileAction,
  updateStaffProfileAction,
} from "@/shared/lib/actions/staff-actions";
import { useAuth } from "@/shared/lib/auth/auth-context";
import { Portal } from "@/shared/ui/portal";
import { Button } from "@/shared/ui/button";
// ── Isolated dynamic imports — error-logged for production debugging ──
// [LOCAL DOCS ✓ → guides/lazy-loading.md] — named export via { default: T }
// Setiap external component di-lazy load agar module-level crash
// hanya menggagalkan section itu sendiri, bukan seluruh dashboard.
//
// Loader HARUS return { default: Component } — sesuai contract dynamic().
// SSR dikendalikan per-section di sini, bukan di registry
// (inline sections inherit page SSR behavior, hanya lazy sections bisa override).

/** Reusable type untuk dynamic import loaders — enforces { default: T } contract */
type LazyLoader<T> = () => Promise<{ default: T }>;

function lazySection<T extends React.ComponentType<any>>(
  loader: LazyLoader<T>,
  name: string,
  options?: { ssr?: boolean }
) {
  const Lazy = dynamic(
    () => loader().catch((err) => {
      console.error(`[Dashboard] Failed to load section "${name}":`, err);
      throw err; // Re-throw → SectionErrorBoundary tangkap
    }),
    { loading: () => <SectionSkeleton />, ssr: options?.ssr ?? false }
  );
  Lazy.displayName = `LazySection(${name})`;
  return Lazy;
}

// Callers: return { default: NamedExport } — align dengan dynamic() contract
const LazyCouponManager = lazySection(
  () => import("@/shared/components/admin/CouponManager").then((m) => ({ default: m.CouponManager })),
  "CouponManager"
);
const LazyCategoryManager = lazySection(
  () => import("@/shared/components/admin/CategoryManager").then((m) => ({ default: m.CategoryManager })),
  "CategoryManager"
);
const LazySettingsSection = lazySection(
  () => import("@/shared/components/admin/SettingsSection").then((m) => ({ default: m.SettingsSection })),
  "SettingsSection"
);
const LazyAdminArticleManager = lazySection(
  () => import("@/shared/components/admin/AdminArticleManager").then((m) => ({ default: m.AdminArticleManager })),
  "AdminArticleManager"
);
const LazyAuditLogPanel = lazySection(
  () => import("@/shared/components/admin/AuditLogPanel").then((m) => ({ default: m.AuditLogPanel })),
  "AuditLogPanel"
);
const CustomerDetail = dynamic(
  () => import("@/shared/components/admin/CustomerDetail").then((m) => ({ default: m.CustomerDetail })),
  { loading: () => <SectionSkeleton />, ssr: false }
);

import { toast } from "sonner";

// ── Types for admin dashboard data ──
type AdminOrder = {
  id: string;
  customer: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: number;
};
type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  price: number;
  category: string;
  status: "active" | "low_stock" | "out_of_stock";
};
type CustomerItem = {
  id: string;
  name: string;
  email: string;
  orders: number;
  totalSpent: number;
  lastOrder: string;
  tier: string;
};


// ── Status badge — from canonical source ──
const statusConfig = ORDER_STATUS_CONFIG;

const inventoryStatusConfig = {
  active: { label: "Aktif", class: "bg-emerald-100 text-emerald-800" },
  low_stock: { label: "Stok Rendah", class: "bg-amber-100 text-amber-800" },
  out_of_stock: { label: "Habis", class: "bg-red-100 text-red-700" },
};

// ╔══════════════════════════════════════════════════════════════════╗
// ║  SECTION REGISTRY — Single Source of Truth                      ║
// ╠══════════════════════════════════════════════════════════════════╣
// ║  Semua section didefinisikan di sini. Untuk menambah section:   ║
// ║  1. Tambahkan entry baru ke SECTION_REGISTRY                    ║
// ║  2. Buat component-nya                                         ║
// ║  Tidak perlu edit render logic, navItems, atau VALID_SECTIONS.  ║
// ║                                                                  ║
// ║  ⛔ FORBIDDEN TO FORK:                                          ║
// ║  Membuat mapping/config paralel di luar registry (prefetch map, ║
// ║  cache map, analytics map, dsb) adalah PELANGGARAN arsitektur.  ║
// ║  Semua behavior HARUS masuk di entry.behavior.                  ║
// ║  Semua UI metadata HARUS masuk di entry.ui.                     ║
// ║  Jika behavior baru dibutuhkan, extend type SectionEntry.       ║
// ╚══════════════════════════════════════════════════════════════════╝

type SectionEntry = {
  /** Component React yang di-render untuk section ini */
  component: React.ComponentType<{ isVisible?: boolean }>;
  /** Layer UI: Murni urusan tampilan layar dan navigasi */
  ui: {
    label: string;
    icon: string;
    errorLabel: string;
  };
  /** Layer Behavior: Konfigurasi sistem di balik layar (opsional) */
  behavior?: {
    /** Raw import() loader for intent-based prefetch on hover/focus.
     *  browser caches the module — subsequent dynamic() call is instant. */
    prefetch?: () => Promise<unknown>;
  };
};

const SECTION_REGISTRY = {
  overview: {
    component: OverviewSection,
    ui: { label: "Dashboard", icon: "space_dashboard", errorLabel: "Overview" },
  },
  orders: {
    component: OrdersSection,
    ui: { label: "Pesanan", icon: "package_2", errorLabel: "Pesanan" },
  },
  inventory: {
    component: InventorySection,
    ui: { label: "Inventaris", icon: "inventory_2", errorLabel: "Inventaris" },
  },
  categories: {
    component: LazyCategoryManager,
    ui: { label: "Kategori", icon: "category", errorLabel: "Kategori" },
    behavior: { prefetch: () => import("@/shared/components/admin/CategoryManager") },
  },
  customers: {
    component: CustomersSection,
    ui: { label: "Pelanggan", icon: "group", errorLabel: "Pelanggan" },
  },
  articles: {
    component: LazyAdminArticleManager,
    ui: { label: "Artikel", icon: "article", errorLabel: "Artikel" },
    behavior: { prefetch: () => import("@/shared/components/admin/AdminArticleManager") },
  },
  reviews: {
    component: ReviewsSection,
    ui: { label: "Ulasan", icon: "rate_review", errorLabel: "Ulasan" },
  },
  team: {
    component: TeamManagementSection,
    ui: { label: "Tim & Expert", icon: "group_work", errorLabel: "Tim" },
  },
  coupons: {
    component: LazyCouponManager,
    ui: { label: "Kupon", icon: "confirmation_number", errorLabel: "Kupon" },
    behavior: { prefetch: () => import("@/shared/components/admin/CouponManager") },
  },
  activity: {
    component: LazyAuditLogPanel,
    ui: { label: "Aktivitas", icon: "history", errorLabel: "Aktivitas" },
    behavior: { prefetch: () => import("@/shared/components/admin/AuditLogPanel") },
  },
  settings: {
    component: LazySettingsSection,
    ui: { label: "Pengaturan", icon: "settings", errorLabel: "Pengaturan" },
    behavior: { prefetch: () => import("@/shared/components/admin/SettingsSection") },
  },
} as const satisfies Record<string, SectionEntry>;

// ── Network-Aware Prefetch Guard ──
// Prevents prefetch on slow/metered connections (saveData, 2G, slow-2G).
// Uses Navigator.connection (Network Information API) — gracefully
// degrades to "allow" if API is unavailable.
function canPrefetch(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as any).connection;
  if (!conn) return true; // API not available → assume good connection
  if (conn.saveData) return false;
  if (["slow-2g", "2g"].includes(conn.effectiveType)) return false;
  return true;
}

// ── Intent-Based Prefetch (registry-driven, idempotent, network-aware) ──
const _prefetched = new Set<string>();

/** Prefetch a section's JS chunk. Reads from SECTION_REGISTRY.behavior.prefetch.
 *  - Network-aware: skips on saveData / slow connections
 *  - Idempotent: calling twice with the same key is a no-op
 *  - Fire-and-forget: failure silently allows retry on next hover */
export function prefetchSection(key: string): void {
  if (_prefetched.has(key)) return;
  if (!canPrefetch()) return;
  const entry = SECTION_REGISTRY[key as Section] as SectionEntry;
  const loader = entry?.behavior?.prefetch;
  if (!loader) return;
  _prefetched.add(key);
  loader().catch(() => {
    _prefetched.delete(key); // allow retry on next hover
  });
}

// ── Derived types & constants (dari registry, bukan manual) ──
type Section = keyof typeof SECTION_REGISTRY;
const VALID_SECTIONS = new Set<Section>(Object.keys(SECTION_REGISTRY) as Section[]);
const navItems = (Object.entries(SECTION_REGISTRY) as [Section, SectionEntry][]).map(
  ([key, entry]) => ({ key, label: entry.ui.label, icon: entry.ui.icon })
);

export default function StaffDashboardPage() {
  // ── URL-driven section (Phase 2 NAV-1) ──
  // Source of truth: ?section= query param from boilerplate sidebar.
  // Validates against VALID_SECTIONS set. Invalid/missing → "overview".
  const searchParams = useSearchParams();
  const rawSection = searchParams.get("section") ?? "overview";
  const section: Section = VALID_SECTIONS.has(rawSection as Section)
    ? (rawSection as Section)
    : "overview";


  const { user } = useAuth();
  const userCtx = user ? { id: user.id, role: user.role } : undefined;

  // ── Dashboard Engine: persistent mount with timestamp LRU ──
  // Sections stay in DOM after first visit. Active section is visible,
  // others hidden via CSS. Max 5 mounted simultaneously — LRU eviction
  // removes the least-recently-accessed section when cap is exceeded.
  const { mountedSections, visibilityClass } = useSectionManager({
    activeSection: section,
    maxMounted: 5,
  });

  // ── Declarative render: registry-driven, zero hardcoded branching ──
  return (
    <div>
      {(Object.entries(SECTION_REGISTRY) as [Section, SectionEntry][]).map(
        ([key, entry]) => {
          const { component: Component, ui: { errorLabel } } = entry;
          if (!mountedSections.has(key)) return null;
          return (
            <div key={key} className={visibilityClass(key)}>
              <SectionErrorBoundary sectionName={errorLabel} user={userCtx}>
                <Component isVisible={section === key} />
              </SectionErrorBoundary>
            </div>
          );
        }
      )}
    </div>
  );
}

// ── Section skeleton — shared by dynamic() loading + inline spinners ──
// min-h-[40vh] prevents CLS (Cumulative Layout Shift) per dashboard contract.
function SectionSkeleton() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <span className="material-symbols-outlined text-brand-dark/30 animate-spin">
        progress_activity
      </span>
    </div>
  );
}

// ── Loading spinner helper (alias for backward compat) ──
const LoadingSpinner = SectionSkeleton;

// ── Shared error state for data-fetching sections ──
function SectionError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
      <span className="material-symbols-outlined text-3xl text-red-400">error</span>
      <p className="text-brand-dark/50 text-sm">Gagal memuat data</p>
      <button
        onClick={onRetry}
        className="text-brand-accent text-xs font-semibold hover:underline"
      >
        Coba lagi
      </button>
    </div>
  );
}

// ── Stale data indicator (data trust UX) ──
// Shows when data has exceeded staleTime but hasn't been refreshed.
// Only used in sections without auto-refresh (base useSafeDataLoader).
// Wrapped in fixed-height container to prevent CLS when toggling.
function StaleIndicator({ onRefresh }: { onRefresh: () => void }) {
  return (
    <div className="flex h-8 items-center gap-2 rounded-lg bg-amber-50 px-3 text-xs text-amber-700">
      <span className="material-symbols-outlined text-sm">schedule</span>
      <span>Data mungkin tidak terbaru</span>
      <button onClick={onRefresh} className="ml-auto font-semibold hover:underline">
        Perbarui
      </button>
    </div>
  );
}

// ═══════════════════════════════════════
// Overview / Analytics
// ═══════════════════════════════════════
function OverviewSection() {
  // Composite fetcher: 3 parallel server actions → 1 atomic data unit
  const fetchOverviewData = useCallback(async () => {
    const [dashStats, top, orders] = await Promise.all([
      fetchDashboardStats(),
      fetchTopProducts(),
      fetchAdminOrders(),
    ]);
    return {
      stats: [
        { ...dashStats.revenue, label: "Revenue", icon: "payments", format: (v: number) => formatRupiah(v) },
        { ...dashStats.orders, label: "Pesanan", icon: "package_2", format: (v: number) => v.toString() },
        { ...dashStats.customers, label: "Pelanggan", icon: "group", format: (v: number) => v.toString() },
        { ...dashStats.avgOrderValue, label: "Rata-rata Order", icon: "analytics", format: (v: number) => formatRupiah(v) },
      ] as { label: string; icon: string; value: number; change: number; period: string; format: (v: number) => string }[],
      topProducts: top,
      recentOrders: orders.slice(0, 5),
    };
  }, []);

  const { data: overview, isLoading, error, isStale, reload } = useSafeDataLoader(fetchOverviewData, { staleTime: 120_000 });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <SectionError onRetry={reload} />;

  const stats = overview?.stats ?? [];
  const topProducts = overview?.topProducts ?? [];
  const recentOrders = overview?.recentOrders ?? [];

  // Revenue chart: no monthly breakdown table in DB yet — placeholder
  const revenueChart: { month: string; revenue: number }[] = [];

  return (
    <div className="space-y-6">
      {isStale && <StaleIndicator onRefresh={reload} />}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border-brand-border rounded-xl border bg-white p-4 md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="material-symbols-outlined text-brand-dark/30 text-xl">{s.icon}</span>
              <span
                className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${s.change >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                  }`}
              >
                {s.change >= 0 ? "+" : ""}
                {s.change}%
              </span>
            </div>
            <p className="text-brand-dark text-lg font-bold md:text-xl">{s.format(s.value)}</p>
            <p className="text-brand-dark/40 mt-0.5 text-xs">{s.period}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="border-brand-border rounded-xl border bg-white p-5 lg:col-span-2">
          <h3 className="text-brand-dark mb-4 text-sm font-bold">Revenue Bulanan</h3>
          {revenueChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--brand-border))" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "hsl(var(--brand-dark) / 0.4)" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(var(--brand-dark) / 0.4)" }}
                  tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`}
                />
                <Tooltip
                  formatter={(value) => [formatRupiah(value as number), "Revenue"]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(var(--brand-border))",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="revenue" fill="hsl(var(--brand-dark))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-brand-dark/30 flex h-[240px] items-center justify-center text-sm">
              Belum ada data revenue bulanan
            </div>
          )}
        </div>
        <div className="border-brand-border rounded-xl border bg-white p-5">
          <h3 className="text-brand-dark mb-4 text-sm font-bold">Produk Terlaris</h3>
          <div className="space-y-3">
            {topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="bg-brand-surface text-brand-dark/40 text-2xs flex h-6 w-6 items-center justify-center rounded-full font-bold">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-brand-dark truncate text-xs font-semibold">{p.name}</p>
                  <p className="text-2xs text-brand-dark/40">{p.sold} terjual</p>
                </div>
                <p className="text-brand-dark text-xs font-bold">{formatRupiah(p.revenue)}</p>
              </div>
            ))}
            {topProducts.length === 0 && (
              <p className="text-brand-dark/30 py-4 text-center text-xs">
                Belum ada data penjualan
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="border-brand-border rounded-xl border bg-white">
        <div className="flex items-center justify-between p-5 pb-3">
          <h3 className="text-brand-dark text-sm font-bold">Pesanan Terbaru</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-brand-border/50 border-t">
                <th className="text-brand-dark/40 px-5 py-2.5 text-left text-xs font-semibold">
                  ID
                </th>
                <th className="text-brand-dark/40 px-5 py-2.5 text-left text-xs font-semibold">
                  Pelanggan
                </th>
                <th className="text-brand-dark/40 px-5 py-2.5 text-left text-xs font-semibold">
                  Tanggal
                </th>
                <th className="text-brand-dark/40 px-5 py-2.5 text-left text-xs font-semibold">
                  Status
                </th>
                <th className="text-brand-dark/40 px-5 py-2.5 text-right text-xs font-semibold">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr
                  key={o.id}
                  className="border-brand-border/30 hover:bg-brand-surface/30 border-t"
                >
                  <td className="text-brand-dark/60 px-5 py-3 font-mono text-xs">{o.id}</td>
                  <td className="text-brand-dark px-5 py-3 font-medium">{o.customer}</td>
                  <td className="text-brand-dark/50 px-5 py-3 text-xs">
                    {new Date(o.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${statusConfig[o.status].class}`}
                    >
                      {statusConfig[o.status].label}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold">{formatRupiah(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// Orders Management with Slide-Over
// ═══════════════════════════════════════
function OrdersSection({ isVisible }: { isVisible?: boolean }) {
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<AdminOrderDetail | null>(null);

  const { data: orders, isLoading, error, reload } = useSafeDataLoaderWithVisibility(fetchAdminOrders, Boolean(isVisible), { staleTime: 120_000 });

  // Portal safety: close slide-over when section hidden
  useEffect(() => {
    if (!isVisible) {
      setSelectedOrderId(null);
      setSelectedDetail(null);
    }
  }, [isVisible]);

  const orderList = orders ?? [];
  const filtered = filter === "all" ? orderList : orderList.filter((o) => o.status === filter);

  const handleSelectOrder = async (orderId: string) => {
    setSelectedOrderId(orderId);
    const detail = await fetchOrderDetail(orderId);
    setSelectedDetail(detail);
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    await updateAdminOrderStatus(orderId, newStatus);
    reload(); // refetch orders after status change (version-guarded)
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <SectionError onRetry={reload} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "processing", "shipped", "delivered", "cancelled"] as const).map(
            (f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${filter === f
                  ? "bg-brand-dark text-white"
                  : "text-brand-dark/60 border-brand-border border bg-white"
                  }`}
              >
                {f === "all"
                  ? `Semua (${orderList.length})`
                  : `${statusConfig[f].label} (${orderList.filter((o) => o.status === f).length})`}
              </button>
            )
          )}
        </div>
      </div>

      <div className="border-brand-border overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-surface/50">
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Order ID
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Pelanggan
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Tanggal
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-center text-xs font-semibold">
                  Item
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Status
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Total
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr
                  key={o.id}
                  className="border-brand-border/30 hover:bg-brand-surface/20 border-t"
                >
                  <td className="px-5 py-3 font-mono text-xs">{o.id}</td>
                  <td className="px-5 py-3 font-medium">{o.customer}</td>
                  <td className="text-brand-dark/50 px-5 py-3 text-xs">
                    {new Date(o.date).toLocaleDateString("id-ID")}
                  </td>
                  <td className="px-5 py-3 text-center text-xs">{o.items}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${statusConfig[o.status].class}`}
                    >
                      {statusConfig[o.status].label}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold">{formatRupiah(o.total)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleSelectOrder(o.id)}
                      className="text-brand-accent text-xs font-semibold hover:underline"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDetail && (
        <OrderSlideOver
          order={selectedDetail}
          onClose={() => {
            setSelectedOrderId(null);
            setSelectedDetail(null);
          }}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// Inventory with Product Form
// ═══════════════════════════════════════
function InventorySection({ isVisible }: { isVisible?: boolean }) {
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<ProductEditData | null>(null);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: inventory, isLoading, error, reload: loadInventory } = useSafeDataLoaderWithVisibility(fetchInventory, Boolean(isVisible), { staleTime: 300_000 });

  // Portal safety: close modals when section hidden
  useEffect(() => {
    if (!isVisible) {
      setDeleteConfirm(null);
      setShowForm(false);
      setDeletingId(null);
    }
  }, [isVisible]);

  const inventoryList = inventory ?? [];

  const handleInlineStockEdit = async (id: string, newStock: number) => {
    // NaN/Infinity guard — server also validates, but fail fast at UI
    if (!Number.isFinite(newStock) || newStock < 0) {
      toast.error("Stok harus berupa angka positif");
      return; // Keep editing mode so user can correct input
    }

    const result = await updateStockAction(id, Math.floor(newStock));
    if (result.success) {
      setEditingStock(null); // Exit edit mode ONLY on success
      toast.success("Stok berhasil diupdate");
      loadInventory();
    } else {
      toast.error(result.error);
    }
  };

  const handleEditProduct = async (id: string) => {
    try {
      const product = await fetchProductForEdit(id);
      if (product) {
        setEditData(product);
        setShowForm(true);
      } else {
        toast.error("Produk tidak ditemukan atau data corrupt");
      }
    } catch {
      toast.error("Gagal memuat data produk. Periksa koneksi dan coba lagi.");
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId === id) return; // Per-item double-click guard
    setDeletingId(id);
    try {
      const result = await deleteProductAction(id);
      if (result.success) {
        toast.success("Produk berhasil dihapus");
        setDeleteConfirm(null);
        loadInventory();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Gagal menghapus produk. Coba lagi.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleFormSaved = () => {
    loadInventory(); // Refresh table after save
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <SectionError onRetry={loadInventory} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-brand-dark/50 text-xs">{inventoryList.length} produk</p>
        <button
          onClick={() => {
            setEditData(null);
            setShowForm(true);
          }}
          className="bg-brand-dark hover:bg-brand-dark/90 flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Tambah Produk
        </button>
      </div>

      <div className="border-brand-border overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-surface/50">
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Produk
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  SKU
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Kategori
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-center text-xs font-semibold">
                  Stok
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Status
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Harga
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {inventoryList.map((item) => {
                const st = inventoryStatusConfig[item.status];
                return (
                  <tr
                    key={item.id}
                    className={`border-brand-border/30 hover:bg-brand-surface/20 border-t ${item.status === "low_stock" ? "bg-amber-50/30" : item.status === "out_of_stock" ? "bg-red-50/30" : ""}`}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="bg-brand-surface flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                          <span className="material-symbols-outlined text-brand-dark/30 text-sm">
                            potted_plant
                          </span>
                        </div>
                        <span className="text-brand-dark font-medium">{item.name}</span>
                      </div>
                    </td>
                    <td className="text-brand-dark/50 px-5 py-3 font-mono text-xs">{item.sku}</td>
                    <td className="px-5 py-3 text-xs">{item.category}</td>
                    <td className="px-5 py-3 text-center">
                      {editingStock === item.id ? (
                        <input
                          type="number"
                          defaultValue={item.stock}
                          className="w-16 rounded border px-1 py-0.5 text-center text-sm"
                          autoFocus
                          onBlur={(e) => handleInlineStockEdit(item.id, Number(e.target.value))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              handleInlineStockEdit(
                                item.id,
                                Number((e.target as HTMLInputElement).value)
                              );
                          }}
                        />
                      ) : (
                        <button
                          onClick={() => setEditingStock(item.id)}
                          className="hover:text-brand-accent cursor-pointer font-semibold"
                          title="Klik untuk edit stok"
                        >
                          {item.stock}
                        </button>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${st.class}`}
                      >
                        {st.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold">
                      {formatRupiah(item.price)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleEditProduct(item.id)}
                        className="text-brand-accent text-xs font-semibold hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(item.id)}
                        className="ml-2 text-xs font-semibold text-red-500 hover:underline"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {deleteConfirm && (
        <Portal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => !deletingId && setDeleteConfirm(null)} />
            <div className="relative max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-2xl">
              <h3 className="text-brand-dark font-bold">Hapus Produk?</h3>
              <p className="text-brand-dark/70 text-sm">
                Produk akan dihapus permanen dan tidak bisa dikembalikan.
              </p>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)} disabled={!!deletingId}>
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={!!deletingId}
                >
                  {deletingId ? "Menghapus..." : "Hapus"}
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {showForm && (
        <ProductFormTabs
          editData={editData ?? undefined}
          onClose={() => setShowForm(false)}
          onSaved={handleFormSaved}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// Customers with Detail Slide-Over
// ═══════════════════════════════════════
function CustomersSection() {
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);

  const { data: customers, isLoading, error, isStale, reload } = useSafeDataLoader(fetchCustomers, { staleTime: 300_000 });

  const customerList = customers ?? [];

  const tierColors: Record<string, string> = {
    Platinum: "bg-violet-100 text-violet-700",
    Gold: "bg-amber-100 text-amber-700",
    Silver: "bg-gray-100 text-gray-600",
    Bronze: "bg-orange-100 text-orange-700",
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <SectionError onRetry={reload} />;

  return (
    <>
      {isStale && <StaleIndicator onRefresh={reload} />}
      <div className="border-brand-border overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-surface/50">
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Pelanggan
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Tier
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-center text-xs font-semibold">
                  Pesanan
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Total Belanja
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Order Terakhir
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {customerList.map((c) => (
                <tr
                  key={c.id}
                  className="border-brand-border/30 hover:bg-brand-surface/20 border-t"
                >
                  <td className="px-5 py-3">
                    <div>
                      <p className="text-brand-dark font-medium">{c.name}</p>
                      <p className="text-2xs text-brand-dark/40">{c.email}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${tierColors[c.tier] || "bg-gray-100"}`}
                    >
                      {c.tier}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center">{c.orders}</td>
                  <td className="px-5 py-3 text-right font-semibold">
                    {formatRupiah(c.totalSpent)}
                  </td>
                  <td className="text-brand-dark/50 px-5 py-3 text-xs">
                    {new Date(c.lastOrder).toLocaleDateString("id-ID")}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setSelectedCustomer(c)}
                      className="text-brand-accent text-xs font-semibold hover:underline"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedCustomer && (
        <CustomerDetail customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} />
      )}
    </>
  );
}



// ═══════════════════════════════════════
// Reviews Moderation
// ═══════════════════════════════════════
type AdminReview = {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  photos: string[];
  isVerified: boolean;
  customerName: string;
  customerEmail: string;
  productName: string;
  productSlug: string;
  date: string;
};

function ReviewsSection({ isVisible }: { isVisible?: boolean }) {
  const [filter, setFilter] = useState<"all" | "verified" | "unverified">("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const { data: reviews, isLoading, error, reload: loadReviews } = useSafeDataLoaderWithVisibility(fetchAdminReviews, Boolean(isVisible), { staleTime: 300_000 });

  // Portal safety: close delete confirm when section hidden
  useEffect(() => {
    if (!isVisible) {
      setDeleteConfirmId(null);
    }
  }, [isVisible]);

  const reviewList = reviews ?? [];

  const handleToggleVerified = async (id: string) => {
    const result = await toggleReviewVerifiedAction(id);
    if (result.success) {
      toast.success(result.isVerified ? "Ulasan diverifikasi" : "Verifikasi dibatalkan");
      loadReviews(); // refetch after toggle (version-guarded)
    } else {
      toast.error(result.error);
    }
  };

  const handleDelete = async (id: string) => {
    const result = await deleteReviewAction(id);
    if (result.success) {
      setDeleteConfirmId(null);
      toast.success("Ulasan dihapus");
      loadReviews(); // refetch after delete (version-guarded)
    } else {
      toast.error(result.error);
    }
  };

  const filtered =
    filter === "all"
      ? reviewList
      : filter === "verified"
        ? reviewList.filter((r) => r.isVerified)
        : reviewList.filter((r) => !r.isVerified);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <SectionError onRetry={loadReviews} />;

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {(["all", "unverified", "verified"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${filter === f
                ? "bg-brand-dark text-white"
                : "text-brand-dark/60 border-brand-border border bg-white"
                }`}
            >
              {f === "all"
                ? `Semua (${reviewList.length})`
                : f === "unverified"
                  ? `Belum Verifikasi (${reviewList.filter((r) => !r.isVerified).length})`
                  : `Terverifikasi (${reviewList.filter((r) => r.isVerified).length})`}
            </button>
          ))}
        </div>
        <p className="text-brand-dark/50 text-xs">{filtered.length} ulasan</p>
      </div>

      {/* Table */}
      <div className="border-brand-border overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-surface/50">
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Produk
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Pelanggan
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-center text-xs font-semibold">
                  Rating
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Komentar
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-center text-xs font-semibold">
                  Status
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-left text-xs font-semibold">
                  Tanggal
                </th>
                <th className="text-brand-dark/50 px-5 py-3 text-right text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  className="border-brand-border/30 hover:bg-brand-surface/20 border-t"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/product/${r.productSlug}`}
                      className="text-brand-dark hover:text-brand-accent text-xs font-medium"
                      target="_blank"
                    >
                      {r.productName}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <div>
                      <p className="text-brand-dark text-xs font-medium">{r.customerName}</p>
                      <p className="text-2xs text-brand-dark/40">{r.customerEmail}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <span
                          key={s}
                          className={`material-symbols-outlined text-sm ${s <= r.rating ? "text-amber-400" : "text-brand-border"}`}
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="max-w-[200px] px-5 py-3">
                    {r.title && (
                      <p className="text-brand-dark truncate text-xs font-semibold">{r.title}</p>
                    )}
                    <p className="text-brand-dark/60 truncate text-xs">{r.comment}</p>
                    {r.photos.length > 0 && (
                      <div className="mt-2 flex gap-1.5">
                        {r.photos.map((url, i) => (
                          <div
                            key={i}
                            className="border-brand-border h-10 w-10 overflow-hidden rounded border"
                          >
                            <img
                              src={url}
                              alt={`Foto ${i + 1}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${r.isVerified
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                        }`}
                    >
                      {r.isVerified ? "Verified" : "Pending"}
                    </span>
                  </td>
                  <td className="text-brand-dark/50 px-5 py-3 text-xs">
                    {new Date(r.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleToggleVerified(r.id)}
                      className={`text-xs font-semibold hover:underline ${r.isVerified ? "text-amber-600" : "text-emerald-600"}`}
                    >
                      {r.isVerified ? "Unverify" : "Verify"}
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(r.id)}
                      className="ml-3 text-xs font-semibold text-red-500 hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-brand-dark/30 px-5 py-10 text-center text-xs">
                    Tidak ada ulasan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirmId && (
        <Portal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setDeleteConfirmId(null)}
            />
            <div className="relative max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-2xl">
              <h3 className="text-brand-dark font-bold">Hapus Ulasan?</h3>
              <p className="text-brand-dark/70 text-sm">Ulasan akan dihapus permanen.</p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDeleteConfirmId(null)}
                >
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handleDelete(deleteConfirmId)}
                >
                  Hapus
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// Team & Expert Management
// ═══════════════════════════════════════
type StaffProfileItem = {
  id: string;
  shortName: string;
  title: string;
  avatar: string | null;
  staffRole: string;
  isTeamVisible: boolean;
  teamSortOrder: number;
  user: { name: string | null; email: string | null };
  _count: { articles: number; curatedProducts: number };
};

type EligibleUser = {
  id: string;
  name: string | null;
  email: string;
  role: string;
};

function TeamManagementSection({ isVisible }: { isVisible?: boolean }) {
  const [profiles, setProfiles] = useState<StaffProfileItem[]>([]);
  const [eligibleUsers, setEligibleUsers] = useState<EligibleUser[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editProfile, setEditProfile] = useState<StaffProfileItem | null>(null);

  // Composite fetcher for team data
  const fetchTeamData = useCallback(async () => {
    const [staffData, users] = await Promise.all([fetchStaffProfiles(), fetchEligibleStaffUsers()]);
    return { profiles: staffData as StaffProfileItem[], eligibleUsers: users };
  }, []);

  const { data: teamData, isLoading, error, reload: loadData } = useSafeDataLoaderWithVisibility(fetchTeamData, Boolean(isVisible), { staleTime: 600_000 });

  // Sync derived state from hook data
  useEffect(() => {
    if (teamData) {
      setProfiles(teamData.profiles);
      setEligibleUsers(teamData.eligibleUsers);
    }
  }, [teamData]);

  // Portal safety: close form when section hidden
  useEffect(() => {
    if (!isVisible) {
      setShowForm(false);
    }
  }, [isVisible]);

  // ── Form state ──
  const [formUserId, setFormUserId] = useState("");
  const [formShortName, setFormShortName] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formBio, setFormBio] = useState("");
  const [formStaffRole, setFormStaffRole] = useState("");
  const [formBadge, setFormBadge] = useState("");
  const [formIsVisible, setFormIsVisible] = useState(true);
  const [formSortOrder, setFormSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setFormUserId("");
    setFormShortName("");
    setFormTitle("");
    setFormBio("");
    setFormStaffRole("");
    setFormBadge("");
    setFormIsVisible(true);
    setFormSortOrder(0);
    setEditProfile(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (p: StaffProfileItem) => {
    setEditProfile(p);
    setFormUserId(p.id);
    setFormShortName(p.shortName);
    setFormTitle(p.title);
    setFormBio("");
    setFormStaffRole(p.staffRole);
    setFormBadge("");
    setFormIsVisible(p.isTeamVisible);
    setFormSortOrder(p.teamSortOrder);
    setShowForm(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editProfile) {
        const result = await updateStaffProfileAction(editProfile.id, {
          shortName: formShortName,
          title: formTitle,
          bio: formBio || undefined,
          staffRole: formStaffRole,
          badge: formBadge || undefined,
          isTeamVisible: formIsVisible,
          teamSortOrder: formSortOrder,
        });
        if (result.success) {
          toast.success("Profil staf diupdate!");
          setShowForm(false);
          resetForm();
          loadData();
        } else toast.error(result.error);
      } else {
        if (!formUserId) {
          toast.error("Pilih user terlebih dahulu");
          setSaving(false);
          return;
        }
        const result = await createStaffProfileAction({
          userId: formUserId,
          shortName: formShortName,
          title: formTitle,
          bio: formBio,
          staffRole: formStaffRole,
          badge: formBadge || null,
          isTeamVisible: formIsVisible,
          teamSortOrder: formSortOrder,
        });
        if (result.success) {
          toast.success("Profil staf berhasil dibuat!");
          setShowForm(false);
          resetForm();
          loadData();
        } else toast.error(result.error);
      }
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <SectionError onRetry={loadData} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-brand-dark/50 text-xs">{profiles.length} staf terdaftar</p>
        <button
          onClick={openCreate}
          disabled={eligibleUsers.length === 0}
          className="bg-brand-dark hover:bg-brand-dark/90 flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50"
          title={eligibleUsers.length === 0 ? "Tidak ada user yang tersedia" : undefined}
        >
          <span className="material-symbols-outlined text-sm">person_add</span>
          Tambah Profil
        </button>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {profiles.map((p) => (
          <div key={p.id} className="border-brand-border space-y-3 rounded-xl border bg-white p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-brand-surface flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                  <span className="material-symbols-outlined text-brand-dark/30">person</span>
                </div>
                <div className="min-w-0">
                  <h4 className="text-brand-dark truncate text-sm font-semibold">
                    {p.user.name || p.shortName}
                  </h4>
                  <p className="text-2xs text-brand-dark/40 truncate">{p.title}</p>
                </div>
              </div>
              <span
                className={`text-2xs shrink-0 rounded-full px-2 py-0.5 font-semibold ${p.isTeamVisible ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}
              >
                {p.isTeamVisible ? "Visible" : "Hidden"}
              </span>
            </div>
            <div className="text-2xs text-brand-dark/50 flex gap-4">
              <span>{p._count.articles} artikel</span>
              <span>{p._count.curatedProducts} produk</span>
              <span>Order: {p.teamSortOrder}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xs rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                {p.staffRole}
              </span>
              <button
                onClick={() => openEdit(p)}
                className="text-brand-accent text-xs font-semibold hover:underline"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
        {profiles.length === 0 && (
          <div className="text-brand-dark/30 col-span-full py-10 text-center text-xs">
            Belum ada profil staf. Klik &quot;Tambah Profil&quot; untuk memulai.
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <Portal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            />
            <div className="relative max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
                <h3 className="text-brand-dark font-bold">
                  {editProfile ? "Edit Profil Staf" : "Tambah Profil Staf"}
                </h3>
                <button
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  <span className="material-symbols-outlined text-brand-dark/40">close</span>
                </button>
              </div>
              <div className="space-y-4 p-5">
                {/* User selector (create only) */}
                {!editProfile && (
                  <div className="space-y-1.5">
                    <label className="text-brand-dark/70 text-xs font-semibold">User *</label>
                    <select
                      value={formUserId}
                      onChange={(e) => setFormUserId(e.target.value)}
                      className="border-brand-border w-full rounded-lg border bg-white px-3 py-2 text-sm"
                    >
                      <option value="">Pilih user...</option>
                      {eligibleUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name || u.email} ({u.email})
                        </option>
                      ))}
                    </select>
                    <p className="text-2xs text-brand-dark/40">
                      Hanya user non-customer tanpa profil
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-brand-dark/70 text-xs font-semibold">
                      Nama Pendek *
                    </label>
                    <input
                      value={formShortName}
                      onChange={(e) => setFormShortName(e.target.value)}
                      className="border-brand-border w-full rounded-lg border px-3 py-2 text-sm"
                      placeholder="Dr. Hartono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-brand-dark/70 text-xs font-semibold">Staff Role *</label>
                    <input
                      value={formStaffRole}
                      onChange={(e) => setFormStaffRole(e.target.value)}
                      className="border-brand-border w-full rounded-lg border px-3 py-2 text-sm"
                      placeholder="botanist"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-brand-dark/70 text-xs font-semibold">
                    Jabatan / Title *
                  </label>
                  <input
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="border-brand-border w-full rounded-lg border px-3 py-2 text-sm"
                    placeholder="Head Botanist · BMJ Nursery"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-brand-dark/70 text-xs font-semibold">Bio *</label>
                  <textarea
                    value={formBio}
                    onChange={(e) => setFormBio(e.target.value)}
                    rows={3}
                    className="border-brand-border w-full rounded-lg border px-3 py-2 text-sm"
                    placeholder="Pengalaman dan keahlian..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-brand-dark/70 text-xs font-semibold">Badge</label>
                    <input
                      value={formBadge}
                      onChange={(e) => setFormBadge(e.target.value)}
                      className="border-brand-border w-full rounded-lg border px-3 py-2 text-sm"
                      placeholder="Lead Expert"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-brand-dark/70 text-xs font-semibold">Sort Order</label>
                    <input
                      type="number"
                      min={0}
                      value={formSortOrder}
                      onChange={(e) => setFormSortOrder(Number(e.target.value))}
                      className="border-brand-border w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="teamVisible"
                    checked={formIsVisible}
                    onChange={(e) => setFormIsVisible(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="teamVisible" className="text-brand-dark/70 text-xs">
                    Tampilkan di halaman publik
                  </label>
                </div>
              </div>
              <div className="sticky bottom-0 flex gap-3 border-t bg-white px-5 py-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Batal
                </Button>
                <Button className="flex-1" onClick={handleSave} disabled={saving}>
                  {saving && (
                    <span className="material-symbols-outlined mr-1.5 animate-spin text-sm">
                      progress_activity
                    </span>
                  )}
                  {editProfile ? "Update" : "Simpan"}
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

