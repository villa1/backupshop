// ══════════════════════════════════════════════════════════════
// Order Status Transitions — Domain State Machine Guard
// ══════════════════════════════════════════════════════════════
//
// RULE: Order status changes MUST pass through canTransition()
//       before mutating the database. No backdoors.
//
// Lifecycle Graph:
//   pending ──→ paid ──→ processing ──→ shipped ──→ delivered ──→ completed
//       ↓          ↓          ↓
//     expired   cancelled  cancelled
//                                          delivered ──→ returned
//
// Semantic Separation:
//   "expired"   = System-initiated timeout (e.g., unpaid after 24h)
//   "cancelled" = Human-initiated cancellation (admin or customer)
//   "delivered" = Barang sampai di tangan pembeli
//   "completed" = Transaksi final (return window closed, commission settled)
//   "returned"  = Pembeli mengembalikan barang (refund flow)

import type { OrderStatus } from "@/shared/lib/constants/order-status";

/**
 * Defines which status transitions are valid from each state.
 * Terminal states (completed, cancelled, returned, expired) have no
 * outbound transitions — orders in these states are locked.
 */
const VALID_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
    pending: ["paid", "cancelled", "expired"],
    paid: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: ["completed", "returned"],
    completed: [],    // Terminal — transaksi selesai
    cancelled: [],    // Terminal — dibatalkan
    returned: [],    // Terminal — barang dikembalikan
    expired: [],    // Terminal — timeout pembayaran
} as const;

/**
 * Validates whether a status transition is permitted by the domain model.
 * Returns true if `to` is a valid successor of `from`.
 */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
    return VALID_TRANSITIONS[from].includes(to);
}

/**
 * Returns the list of valid next statuses for a given current status.
 * Used by Admin UI to render only actionable status options.
 */
export function getValidTransitions(current: OrderStatus): readonly OrderStatus[] {
    return VALID_TRANSITIONS[current];
}

/**
 * Checks if a status is a terminal (end) state.
 * Orders in terminal states cannot be modified further.
 */
export function isTerminalStatus(status: OrderStatus): boolean {
    return VALID_TRANSITIONS[status].length === 0;
}
