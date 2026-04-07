// ══════════════════════════════════════════════════════════════
// Order Status — Single Source of Truth
// ══════════════════════════════════════════════════════════════
//
// RULE: This is the ONLY place OrderStatus is defined.
//       All imports must come from here. No duplicates allowed.
//
// Lifecycle: pending → paid → processing → shipped → delivered → completed
//                                   ↘ cancelled
//                                   ↘ returned
//                                   ↘ expired
//
// Note: "delivered" ≠ "completed".
//   - delivered = Barang sampai di tangan pembeli.
//   - completed = Transaksi final (refund window closed, commission settled).

export const ORDER_STATUSES = [
    "pending",
    "paid",
    "processing",
    "shipped",
    "delivered",
    "completed",
    "cancelled",
    "returned",
    "expired",
] as const;

/** Canonical OrderStatus type — derived from ORDER_STATUSES array */
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Enum-like constant for typo-safe status comparisons */
export const ORDER_STATUS = {
    PENDING: "pending",
    PAID: "paid",
    PROCESSING: "processing",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
    RETURNED: "returned",
    EXPIRED: "expired",
} as const satisfies Record<string, OrderStatus>;

// ── UI Config: Status Badge Rendering ──

export const ORDER_STATUS_CONFIG: Record<OrderStatus, { label: string; class: string }> = {
    pending: { label: "Menunggu", class: "bg-amber-100 text-amber-800" },
    paid: { label: "Dibayar", class: "bg-teal-100 text-teal-800" },
    processing: { label: "Diproses", class: "bg-blue-100 text-blue-800" },
    shipped: { label: "Dikirim", class: "bg-indigo-100 text-indigo-800" },
    delivered: { label: "Diterima", class: "bg-emerald-100 text-emerald-800" },
    completed: { label: "Selesai", class: "bg-green-100 text-green-800" },
    cancelled: { label: "Dibatalkan", class: "bg-red-100 text-red-700" },
    returned: { label: "Diretur", class: "bg-orange-100 text-orange-800" },
    expired: { label: "Kedaluwarsa", class: "bg-gray-100 text-gray-600" },
};

// ── Admin Status Transition Notes (for OrderTimeline entries) ──

export const ORDER_STATUS_NOTES: Record<OrderStatus, string> = {
    pending: "Status diubah ke Menunggu",
    paid: "Pembayaran diterima",
    processing: "Pembayaran dikonfirmasi, pesanan diproses",
    shipped: "Pesanan dikirim",
    delivered: "Pesanan diterima pembeli",
    completed: "Transaksi selesai",
    cancelled: "Pesanan dibatalkan",
    returned: "Pesanan diretur",
    expired: "Pesanan kedaluwarsa",
};
