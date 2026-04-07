import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { serializeOrderDetail } from "@/shared/lib/serializers/prisma-serializers";

// ══════════════════════════════════════
// Admin Dashboard Stats — Data Access Layer
// ══════════════════════════════════════
// Rule #2:  All Prisma calls live here.
// Rule #3:  Every query uses explicit `select`.
// Rule #4:  Promise.all() for independent reads.
// Rule #9:  Decimal converted to Number before return.

// ── Dashboard Overview Stats ──

/** Aggregated dashboard metrics with 30-day period comparison */
export async function getAdminDashboardStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  // Parallel: current period + previous period + total customers
  const [currentOrders, previousOrders, currentCustomers, previousCustomers] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      _count: true,
      _avg: { total: true },
      where: { createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      _count: true,
      _avg: { total: true },
      where: { createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
    }),
    prisma.user.count({ where: { role: "user", createdAt: { gte: thirtyDaysAgo } } }),
    prisma.user.count({ where: { role: "user", createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
  ]);

  // Percentage change calculator (safe division)
  function pctChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  const curRevenue = Number(currentOrders._sum.total ?? 0);
  const prevRevenue = Number(previousOrders._sum.total ?? 0);

  return {
    revenue: {
      value: curRevenue,
      change: pctChange(curRevenue, prevRevenue),
      period: "30 hari",
    },
    orders: {
      value: currentOrders._count,
      change: pctChange(currentOrders._count, previousOrders._count),
      period: "30 hari",
    },
    customers: {
      value: currentCustomers,
      change: pctChange(currentCustomers, previousCustomers),
      period: "30 hari",
    },
    avgOrderValue: {
      value: Math.round(Number(currentOrders._avg.total ?? 0)),
      change: pctChange(
        Number(currentOrders._avg.total ?? 0),
        Number(previousOrders._avg.total ?? 0)
      ),
      period: "30 hari",
    },
  };
}

// ── Top Products by Sales ──

/** Top selling products by quantity and revenue */
export async function getTopProducts(take = 5) {
  const topItems = await prisma.orderItem.groupBy({
    by: ["productName"],
    _sum: {
      quantity: true,
      unitPrice: true,
    },
    _count: true,
    orderBy: { _count: { quantity: "desc" } },
    take,
  });

  return topItems.map((item) => ({
    name: item.productName,
    sold: item._sum.quantity ?? 0,
    revenue: Number(item._sum.unitPrice ?? 0) * (item._sum.quantity ?? 0),
  }));
}

// ── Inventory List ──

/** All products with stock status for inventory management */
export async function getInventoryList() {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      stock: true,
      price: true,
      isActive: true,
      category: { select: { name: true } },
    },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku ?? "",
    stock: p.stock,
    price: Number(p.price),
    category: p.category.name,
    status:
      p.stock === 0
        ? ("out_of_stock" as const)
        : p.stock <= 3
          ? ("low_stock" as const)
          : ("active" as const),
  }));
}

// ── Customer List ──

/** All customers with order aggregations and computed tier */
export async function getCustomerList(opts?: {
  search?: string;
  tier?: string;
}) {
  const whereClause: Record<string, unknown> = { role: "user" };

  // Search by name or email (case-insensitive via Prisma contains)
  if (opts?.search && opts.search.trim().length > 0) {
    const term = opts.search.trim();
    whereClause.OR = [
      { name: { contains: term } },
      { email: { contains: term } },
    ];
  }

  const customers = await prisma.user.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      orders: {
        select: { total: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const mapped = customers.map((c) => {
    const orderCount = c.orders.length;
    const totalSpent = c.orders.reduce(
      (sum: number, o: { total: unknown }) => sum + Number(o.total),
      0
    );
    const lastOrder = c.orders[0]?.createdAt ?? c.createdAt;

    // Tier computation based on total spend
    let tier = "Bronze";
    if (totalSpent >= 30000000) tier = "Platinum";
    else if (totalSpent >= 10000000) tier = "Gold";
    else if (totalSpent >= 3000000) tier = "Silver";

    return {
      id: c.id,
      name: c.name ?? "Tanpa Nama",
      email: c.email,
      orders: orderCount,
      totalSpent,
      lastOrder: lastOrder.toISOString(),
      tier,
    };
  });

  // Tier filter (post-query since tier is computed, not stored)
  if (opts?.tier && opts.tier !== "all") {
    return mapped.filter((c) => c.tier === opts.tier);
  }

  return mapped;
}

// ── Admin Articles List ──

/** Articles for admin dashboard listing */
export async function getAdminArticles() {
  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      author: true,
      isPublished: true,
      createdAt: true,
    },
  });

  return articles.map((a) => ({
    id: a.id,
    title: a.title,
    author: a.author,
    status: a.isPublished ? ("published" as const) : ("draft" as const),
    date: a.createdAt.toISOString(),
    views: 0, // No views column in schema — placeholder
  }));
}

// ── Admin Order Detail (by ID) ──

/** Full order detail for OrderSlideOver — admin view (no userId filter) */
export async function getAdminOrderDetail(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      subtotal: true,
      discount: true,
      shippingCost: true,
      total: true,
      addressSnapshot: true,
      paymentMethod: true,
      paymentProof: true,
      notes: true,
      trackingCourier: true,
      trackingNumber: true,
      trackingLastUpdate: true,
      createdAt: true,
      user: {
        select: { name: true, email: true, phone: true },
      },
      items: {
        select: {
          id: true,
          productName: true,
          sku: true,
          quantity: true,
          unitPrice: true,
          image: true,
        },
      },
      timeline: {
        select: { status: true, note: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  return order ? serializeOrderDetail(order) : null;
}

/** Find order by orderNumber — returns the order ID for detail lookup */
export async function getOrderIdByNumber(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: { id: true },
  });
  return order?.id ?? null;
}

/** Find order by orderNumber — returns ID + current status for transition validation */
export async function getOrderWithStatus(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    select: { id: true, status: true },
  });
}
