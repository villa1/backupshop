"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Card } from "@/shared/ui/card";
import { Loader2, Mail, Lock } from "lucide-react";
import { toast } from "sonner";


export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isMergingRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.error) {
      setIsLoading(false);
      toast.error(result.error);
    } else {
      toast.success("Login berhasil!");

      // Merge guest cart & wishlist into DB before redirect
      // Guard: prevent duplicate merge if handleSubmit fires twice
      if (isMergingRef.current) return;
      isMergingRef.current = true;
      try {
        // Cart merge
        const cartRaw = localStorage.getItem("bmj-cart");
        if (cartRaw) {
          const cartItems = JSON.parse(cartRaw) as Array<{ plantId: string; quantity: number }>;
          if (cartItems.length > 0) {
            const { mergeLocalCartToDb } = await import("@/shared/lib/actions/cart-actions");
            await mergeLocalCartToDb(
              cartItems.map((i) => ({ productId: i.plantId, quantity: i.quantity }))
            );
            localStorage.removeItem("bmj-cart");
            window.dispatchEvent(new Event("cart-change"));
          }
        }

        // Wishlist merge
        const wishlistRaw = localStorage.getItem("bmj-wishlist");
        if (wishlistRaw) {
          const wishlistIds = JSON.parse(wishlistRaw) as string[];
          if (wishlistIds.length > 0) {
            const { mergeLocalWishlistToDb } =
              await import("@/shared/lib/actions/wishlist-actions");
            await mergeLocalWishlistToDb(wishlistIds);
            localStorage.removeItem("bmj-wishlist");
            window.dispatchEvent(new Event("wishlist-change"));
          }
        }
      } catch (e) {
        console.error("Cart/wishlist merge error:", e);
        // Non-blocking — don't prevent login redirect
      }

      // Determine redirect target:
      // 1. If callbackUrl from proxy AND is a safe internal path, use it
      // 2. Otherwise → /dashboard (parallel routes handle role-based content)
      // Security: prevent open redirect (e.g. ?callbackUrl=https://evil.com)
      const callbackUrl = searchParams?.get("callbackUrl");
      const isSafeCallback =
        typeof callbackUrl === "string" && /^\/(?!\/)/.test(callbackUrl);
      router.push(isSafeCallback ? callbackUrl : "/dashboard");
    }
  };

  return (
    <Card className="mx-auto w-full max-w-md p-8">
      <h1 className="mb-6 text-center font-serif text-2xl font-bold">Login</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              id="email"
              type="email"
              placeholder="nama@email.com"
              className="pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Memproses...
            </>
          ) : (
            "Masuk"
          )}
        </Button>
      </form>
      <div className="text-muted-foreground mt-4 space-y-2 text-center text-sm">
        <p>
          <Link href="/auth/forgot-password" className="text-primary hover:underline">
            Lupa password?
          </Link>
        </p>
        <p>
          Belum punya akun?{" "}
          <Link href="/auth/register" className="text-primary hover:underline">
            Daftar
          </Link>
        </p>
      </div>
    </Card>
  );
}
