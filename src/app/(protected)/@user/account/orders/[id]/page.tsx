"use client";

import { useParams } from "next/navigation";
import OrderDetailContent from "@/shared/components/storefront/account/OrderDetailContent";

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;

  return <OrderDetailContent orderId={orderId} />;
}
