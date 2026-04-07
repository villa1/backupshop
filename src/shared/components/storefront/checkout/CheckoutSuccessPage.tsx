"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckoutSuccess } from "./CheckoutSuccess";

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderNumber = searchParams.get("order");
  const paymentMethod = searchParams.get("payment");
  const createdAt = searchParams.get("created");

  // Redirect to product page if no order number (guard)
  useEffect(() => {
    if (!orderNumber) {
      router.replace("/product");
    }
  }, [orderNumber, router]);

  // Show nothing while redirecting
  if (!orderNumber) {
    return null;
  }

  return (
    <div className="container-page py-12">
      <CheckoutSuccess
        orderNumber={orderNumber}
        orderId=""
        paymentMethod={paymentMethod || undefined}
        orderCreatedAt={createdAt || new Date().toISOString()}
        onContinueShopping={() => router.push("/product")}
      />
    </div>
  );
}
