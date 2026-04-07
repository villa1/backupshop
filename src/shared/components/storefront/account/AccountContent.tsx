"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { updateProfile, getProfile } from "@/shared/lib/actions/profile-actions";
import PasswordChangeForm from "./PasswordChangeForm";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { User } from "lucide-react";
import { OrderHistory } from "./OrderHistory";
import { AddressList } from "./AddressList";
import { WishlistSection } from "./WishlistSection";

type TabKey = "orders" | "addresses" | "wishlist" | "profile";

const VALID_TABS: TabKey[] = ["orders", "addresses", "wishlist", "profile"];

interface AccountContentProps {
  basePath?: string;
}

export function AccountContent({ basePath = "/dashboard" }: AccountContentProps) {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawTab = searchParams?.get("tab") ?? "";

  const isValidTab = VALID_TABS.includes(rawTab as TabKey);
  const activeTab: TabKey = isValidTab ? (rawTab as TabKey) : "orders";

  // ── Lazy mount: track which tabs have been visited ──
  // Tabs stay mounted after first visit so data persists across switches.
  // Only the active tab is visible; others are hidden (display: none).
  //
  // ⚠️ ENGINEERING POLICY (Memory Retention):
  // MAX_MOUNTED_TABS caps how many tabs stay in DOM simultaneously.
  // When exceeded, the OLDEST non-active tab is evicted (LRU strategy).
  // Currently set to 4 (= total tabs, so eviction is dormant).
  // If tabs grow beyond 4, lower this cap and eviction auto-activates.
  //
  // ✅ SAFETY: Verified — none of these components use setInterval,
  // polling, or websocket subscriptions. Safe to keep mounted while hidden.
  // If a future tab adds background effects, it MUST pause when hidden
  // (check activeTab !== tabKey before starting timers/subscriptions).
  const MAX_MOUNTED_TABS = 4;

  const [mountedTabs, setMountedTabs] = useState<Set<TabKey>>(
    () => new Set([activeTab])
  );

  // Mount new tabs on first visit + enforce LRU eviction cap
  useEffect(() => {
    setMountedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);

      // LRU eviction: if over cap, remove oldest non-active tab
      if (next.size > MAX_MOUNTED_TABS) {
        for (const tab of next) {
          if (tab !== activeTab) {
            next.delete(tab);
            break; // remove only 1 (oldest in insertion order)
          }
        }
      }
      return next;
    });
  }, [activeTab]);

  // Normalize invalid URLs to keep state clean
  useEffect(() => {
    if (rawTab && !isValidTab) {
      router.replace(`${basePath}?tab=orders`);
    }
  }, [rawTab, isValidTab, router, basePath]);

  // ── Session loading: render stable container (no visual loading) ──
  // Server already validated session via layout.tsx (getCurrentUserSafe → redirect).
  // Hook is kept for session.user data access, but no spinner is needed.
  // A viewport-relative container prevents layout shift during hydration.
  // Using 40vh (not a fixed px value) to scale with viewport and avoid
  // mismatch with skeleton heights across breakpoints.
  if (status === "loading") {
    return <div className="min-h-[40vh]" />;
  }

  // ── No session guard (defense-in-depth — proxy is primary guard) ──
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <User className="text-muted-foreground/30 mx-auto mb-4 h-16 w-16" />
        <h1 className="mb-2 font-serif text-2xl font-bold">Login Diperlukan</h1>
        <p className="text-muted-foreground mb-6">Silakan login untuk mengakses akun Anda.</p>
        <Button asChild>
          <Link href={`/login?callbackUrl=${basePath}`}>Masuk</Link>
        </Button>
      </div>
    );
  }

  // ── Lazy mount render ──
  // Components stay mounted via className toggle (block/hidden).
  // Data persists across tab switches — no unmount, no re-fetch.
  return (
    <div>
      {mountedTabs.has("orders") && (
        <div className={activeTab === "orders" ? "block" : "hidden"}>
          <OrderHistory />
        </div>
      )}
      {mountedTabs.has("addresses") && (
        <div className={activeTab === "addresses" ? "block" : "hidden"}>
          <AddressList />
        </div>
      )}
      {mountedTabs.has("wishlist") && (
        <div className={activeTab === "wishlist" ? "block" : "hidden"}>
          <WishlistSection />
        </div>
      )}
      {mountedTabs.has("profile") && (
        <div className={activeTab === "profile" ? "block" : "hidden"}>
          <ProfileSection />
        </div>
      )}
    </div>
  );
}

function ProfileSection() {
  const { data: session } = useSession();
  const user = session?.user;
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const profile = await getProfile();
      if (profile) {
        setName(profile.name);
        setPhone(profile.phone);
      }
      setLoaded(true);
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const result = await updateProfile({ name, phone });
    setIsSaving(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Profil berhasil disimpan");
    }
  };

  // ── Standardized skeleton (not inline bg-muted pulse) ──
  if (!loaded)
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-32" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>
    );

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-4">
        <h2 className="text-lg font-semibold">Profil Saya</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-muted-foreground text-sm">Nama</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="focus:ring-primary focus:border-primary w-full rounded-lg border px-3 py-2 text-sm focus:ring-2"
            />
          </div>
          <div className="space-y-1">
            <label className="text-muted-foreground text-sm">Email</label>
            <input
              type="email"
              value={user?.email || ""}
              readOnly
              className="bg-muted w-full cursor-not-allowed rounded-lg border px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-muted-foreground text-sm">Telepon</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="focus:ring-primary focus:border-primary w-full rounded-lg border px-3 py-2 text-sm focus:ring-2"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
        >
          {isSaving ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>
      <hr />
      <PasswordChangeForm />
    </div>
  );
}
