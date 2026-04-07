"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/shared/hooks/use-wishlist";
import { cn } from "@/shared/lib/utils";

interface WishlistNavButtonProps {
  className?: string;
}

export function WishlistNavButton({ className }: WishlistNavButtonProps) {
  const { count } = useWishlist();

  return (
    <Link
      href="/wishlist"
      className={cn(
        "hover:bg-accent relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors",
        className
      )}
      aria-label="Wishlist"
    >
      <Heart className="h-5 w-5" />
      {count > 0 && (
        <span className="bg-destructive absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
