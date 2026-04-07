// Server Component — pre-fetches checkout addresses (mapped DTOs from server)
import { Suspense } from "react";
import CheckoutContent from "@/shared/components/storefront/checkout/CheckoutContent";
import { getCheckoutAddresses } from "@/shared/lib/actions/address-actions";
import { CheckoutFallbackSkeleton } from "@/shared/ui/skeletons";

export default async function Page() {
  // Server owns data. Mapping happens in server action — client receives clean DTOs.
  const initialAddresses = await getCheckoutAddresses();

  return (
    <Suspense fallback={<CheckoutFallbackSkeleton />}>
      <CheckoutContent initialAddresses={initialAddresses} />
    </Suspense>
  );
}
