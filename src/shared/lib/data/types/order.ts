// Order types — Admin-side view models
// OrderStatus: re-exported from canonical source (constants/order-status.ts)
import type { OrderStatus } from "@/shared/lib/constants/order-status";
export type { OrderStatus } from "@/shared/lib/constants/order-status";

export interface AdminOrderDetail {
  id: string;
  customer: string;
  email: string;
  phone: string;
  date: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  items: { name: string; sku: string; qty: number; price: number; image: string }[];
  address: { recipient: string; address: string; city: string; province: string; postal: string };
  tracking: { courier: string; resi: string; lastUpdate: string } | null;
  notes: string;
  paymentMethod: string;
  paymentProof: string | null;
  timeline: { status: string; date: string; note: string }[];
}
