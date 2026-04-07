"use client";
// ══════════════════════════════════════════════════════════════
// Writer Dashboard — ISOLATED FROM CUSTOMER/ADMIN DASHBOARDS
// ══════════════════════════════════════════════════════════════
// Architecture Contract:
// 1. Writer Dashboard is a STANDALONE component — no reuse of AccountContent
// 2. Writer sees ONLY writer-relevant sections: Articles, Drafts, Stats
// 3. NO customer features: no wishlist, no orders, no addresses
// 4. Uses writer-actions.ts (requireWriter auth guard)
// 5. When section count > 4, migrate to Dashboard Engine (useSafeDataLoader)
// ══════════════════════════════════════════════════════════════

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  fetchWriterArticles,
  fetchWriterStats,
  fetchWriterArticle,
  fetchStaffProfile,
  fetchWriterProfileView,
  toggleArticlePublished,
  deleteArticle,
} from "@/shared/lib/actions/writer-actions";
import { updateProfile } from "@/shared/lib/actions/profile-actions";
import { WriterArticleForm } from "@/shared/components/writer/WriterArticleForm";
import { toast } from "sonner";

type ArticleItem = {
  id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  zone: string | null;
  status: "published" | "draft";
  isFeatured: boolean;
  readTime: string;
  date: string;
  updatedAt: string;
};

type WriterStats = {
  total: number;
  published: number;
  drafts: number;
  authorName: string;
  hasStaffProfile: boolean;
};

type WriterView = "list" | "create" | "edit";

type WriterTab = "overview" | "articles" | "drafts" | "profile";

// ── Valid tab registry — O(1) validation for URL params ──
const VALID_TABS = new Set<WriterTab>(["overview", "articles", "drafts", "profile"]);

export default function WriterDashboardPage() {
  // ── URL-driven tab (Phase 2 NAV-2) ──
  // Source of truth: ?tab= query param from boilerplate sidebar.
  // Validates against VALID_TABS set. Invalid/missing → "overview".
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawTab = searchParams.get("tab") ?? "overview";
  const activeTab: WriterTab = VALID_TABS.has(rawTab as WriterTab)
    ? (rawTab as WriterTab)
    : "overview";

  const [view, setView] = useState<WriterView>("list");
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [stats, setStats] = useState<WriterStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editData, setEditData] = useState<Record<string, unknown> | null>(null);
  const [authorName, setAuthorName] = useState("Writer");

  // ── Load Data ──

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [articleData, statsData] = await Promise.all([
        fetchWriterArticles(),
        fetchWriterStats(),
      ]);
      setArticles(articleData);
      setStats(statsData);
      setAuthorName(statsData.authorName);
    } catch (err) {
      console.error("[WriterDashboard] Failed to load data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Actions ──

  const handleTogglePublish = async (id: string) => {
    const result = await toggleArticlePublished(id);
    if (result.success) {
      toast.success("Status publikasi berhasil diubah");
      await loadData();
    } else {
      toast.error(result.error || "Gagal mengubah status");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Hapus artikel "${title}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    const result = await deleteArticle(id);
    if (result.success) {
      toast.success("Artikel berhasil dihapus");
      await loadData();
    } else {
      toast.error(result.error || "Gagal menghapus artikel");
    }
  };

  const handleEdit = async (id: string) => {
    try {
      const data = await fetchWriterArticle(id);
      if (!data) {
        toast.error("Artikel tidak ditemukan");
        return;
      }
      setEditData(data as unknown as Record<string, unknown>);
      setView("edit");
    } catch {
      toast.error("Gagal memuat data artikel");
    }
  };

  const handleCreate = async () => {
    // Check StaffProfile first
    const profileResult = await fetchStaffProfile();
    if (!profileResult.exists) {
      toast.error(profileResult.message);
      return;
    }
    setEditData(null);
    setView("create");
  };

  const handleFormSaved = () => {
    setView("list");
    setEditData(null);
    loadData();
  };

  const handleFormCancel = () => {
    setView("list");
    setEditData(null);
  };

  // ── Article Form Views ──

  if (view === "create") {
    return (
      <div className="space-y-4">
        <WriterArticleForm
          authorName={authorName}
          onSaved={handleFormSaved}
          onCancel={handleFormCancel}
        />
      </div>
    );
  }

  if (view === "edit" && editData) {
    return (
      <div className="space-y-4">
        <WriterArticleForm
          initialData={editData}
          authorName={authorName}
          onSaved={handleFormSaved}
          onCancel={handleFormCancel}
        />
      </div>
    );
  }

  // ── Profile View ──

  if (activeTab === "profile") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-brand-dark">Profil Saya</h1>
          <p className="text-sm text-brand-dark/50">Kelola informasi akun dan profil staf Anda</p>
        </div>
        <WriterProfileTab />
      </div>
    );
  }

  // ── List View (default) ──

  const tabs: { key: WriterTab; label: string; icon: string }[] = [
    { key: "overview", label: "Ringkasan", icon: "space_dashboard" },
    { key: "articles", label: "Artikel", icon: "article" },
    { key: "drafts", label: "Draft", icon: "edit_note" },
    { key: "profile", label: "Profil", icon: "person" },
  ];

  const publishedArticles = articles.filter((a) => a.status === "published");
  const draftArticles = articles.filter((a) => a.status === "draft");

  const displayArticles =
    activeTab === "drafts"
      ? draftArticles
      : activeTab === "articles"
        ? publishedArticles
        : articles;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-brand-dark">Writer Dashboard</h1>
          <p className="text-sm text-brand-dark/50">
            Kelola artikel dan konten Anda
            {stats && <span className="ml-1">— {stats.authorName}</span>}
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Tulis Artikel
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 rounded-lg bg-brand-dark/5 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              const href = tab.key === "overview"
                ? "/dashboard"
                : `/dashboard?tab=${tab.key}`;
              router.replace(href, { scroll: false });
            }}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab.key
              ? "bg-white text-brand-dark shadow-sm"
              : "text-brand-dark/50 hover:text-brand-dark/70"
              }`}
          >
            <span className="material-symbols-outlined text-base">{tab.icon}</span>
            {tab.label}
            {tab.key === "articles" && (
              <span className="ml-0.5 text-xs text-brand-dark/30">({publishedArticles.length})</span>
            )}
            {tab.key === "drafts" && (
              <span className="ml-0.5 text-xs text-brand-dark/30">({draftArticles.length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex min-h-[30vh] items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-brand-dark/20">
            progress_activity
          </span>
        </div>
      )}

      {/* Overview Stats */}
      {!isLoading && activeTab === "overview" && stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon="article"
            label="Total Artikel"
            value={stats.total}
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            icon="public"
            label="Published"
            value={stats.published}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            icon="edit_note"
            label="Draft"
            value={stats.drafts}
            color="bg-amber-50 text-amber-600"
          />
        </div>
      )}

      {/* Article Table */}
      {!isLoading && (
        <div className="overflow-hidden rounded-xl border border-brand-border bg-white">
          <div className="border-b border-brand-border/50 px-5 py-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-brand-dark/70">
                {activeTab === "drafts"
                  ? `Draft (${draftArticles.length})`
                  : activeTab === "articles"
                    ? `Published (${publishedArticles.length})`
                    : `Semua Artikel (${articles.length})`}
              </h2>
            </div>
          </div>

          {displayArticles.length === 0 ? (
            <div className="flex min-h-[20vh] flex-col items-center justify-center gap-2 p-8">
              <span className="material-symbols-outlined text-3xl text-brand-dark/15">
                {activeTab === "drafts" ? "edit_note" : "article"}
              </span>
              <p className="text-sm text-brand-dark/30">
                {activeTab === "drafts"
                  ? "Tidak ada draft"
                  : "Belum ada artikel"}
              </p>
              <button
                onClick={handleCreate}
                className="mt-2 inline-flex items-center gap-1 rounded-md bg-brand-accent/10 px-3 py-1.5 text-xs font-medium text-brand-accent transition-colors hover:bg-brand-accent/20"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                Mulai menulis
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-brand-dark/[0.02]">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-brand-dark/50">Judul</th>
                    <th className="hidden px-5 py-3 text-left text-xs font-semibold text-brand-dark/50 md:table-cell">Kategori</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-brand-dark/50">Status</th>
                    <th className="hidden px-5 py-3 text-left text-xs font-semibold text-brand-dark/50 sm:table-cell">Tanggal</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-brand-dark/50">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/30">
                  {displayArticles.map((article) => (
                    <tr key={article.id} className="transition-colors hover:bg-brand-dark/[0.015]">
                      <td className="px-5 py-3">
                        <div className="max-w-xs">
                          <p className="truncate font-medium text-brand-dark">{article.title}</p>
                          <p className="text-xs text-brand-dark/30">
                            /{article.slug}
                            {article.isFeatured && (
                              <span className="ml-1.5 text-amber-500">★</span>
                            )}
                          </p>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3 md:table-cell">
                        <span className="text-xs text-brand-dark/50">{article.category}</span>
                        {article.zone && (
                          <span className="ml-1 rounded bg-brand-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-brand-accent">
                            {article.zone}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${article.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                            }`}
                        >
                          {article.status === "published" ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="hidden px-5 py-3 sm:table-cell">
                        <span className="text-xs text-brand-dark/40">
                          {new Date(article.date).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleEdit(article.id)}
                            className="rounded-md p-1.5 text-brand-dark/40 transition-colors hover:bg-brand-accent/10 hover:text-brand-accent"
                            title="Edit"
                          >
                            <span className="material-symbols-outlined text-lg">edit</span>
                          </button>
                          <a
                            href={`/knowledge/${article.slug}?preview=true`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md p-1.5 text-brand-dark/40 transition-colors hover:bg-violet-50 hover:text-violet-600"
                            title="Preview"
                          >
                            <span className="material-symbols-outlined text-lg">visibility</span>
                          </a>
                          <button
                            onClick={() => handleTogglePublish(article.id)}
                            className="rounded-md p-1.5 text-brand-dark/40 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            title={article.status === "published" ? "Unpublish" : "Publish"}
                          >
                            <span className="material-symbols-outlined text-lg">
                              {article.status === "published" ? "unpublished" : "publish"}
                            </span>
                          </button>
                          <button
                            onClick={() => handleDelete(article.id, article.title)}
                            className="rounded-md p-1.5 text-brand-dark/40 transition-colors hover:bg-red-50 hover:text-red-600"
                            title="Hapus"
                          >
                            <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
// ── Writer Profile Tab ──
// Dual-layer profile: Account info (name, email, phone) + Staff profile (shortName, title, bio)
// Account info is editable. Staff profile is read-only (admin manages).
function WriterProfileTab() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [staffProfile, setStaffProfile] = useState<{
    shortName: string;
    title: string;
    bio: string;
    avatar: string | null;
    staffRole: string;
    badge: string | null;
  } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchWriterProfileView();
        if (data.account) {
          setName(data.account.name);
          setEmail(data.account.email);
          setPhone(data.account.phone);
        }
        if (data.staff) {
          setStaffProfile(data.staff);
        }
      } catch (err) {
        console.error("[WriterProfile] Failed to load:", err);
      } finally {
        setIsLoading(false);
      }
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

  if (isLoading) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-brand-dark/20">
          progress_activity
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account Info (Editable) */}
      <div className="rounded-xl border border-brand-border bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-brand-dark/70">Informasi Akun</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-brand-dark/50">Nama</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-brand-border px-3 py-2 text-sm focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-brand-dark/50">Email</label>
              <input
                type="email"
                value={email}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-brand-border bg-brand-dark/5 px-3 py-2 text-sm text-brand-dark/50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-brand-dark/50">Telepon</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full rounded-lg border border-brand-border px-3 py-2 text-sm focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90 disabled:opacity-50"
          >
            {isSaving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </div>

      {/* Staff Profile (Read-only — managed by admin) */}
      <div className="rounded-xl border border-brand-border bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-brand-dark/70">Profil Staf</h2>
          <span className="rounded-full bg-brand-dark/5 px-2 py-0.5 text-[10px] font-medium text-brand-dark/40">
            Dikelola Admin
          </span>
        </div>
        {staffProfile ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {staffProfile.avatar ? (
                <img
                  src={staffProfile.avatar}
                  alt={staffProfile.shortName}
                  className="h-14 w-14 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-accent/10 text-lg font-bold text-brand-accent">
                  {staffProfile.shortName.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-semibold text-brand-dark">{staffProfile.shortName}</p>
                <p className="text-sm text-brand-dark/50">{staffProfile.title}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
                    {staffProfile.staffRole}
                  </span>
                  {staffProfile.badge && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                      {staffProfile.badge}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {staffProfile.bio && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-brand-dark/50">Bio</label>
                <p className="text-sm leading-relaxed text-brand-dark/70">{staffProfile.bio}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex min-h-[12vh] flex-col items-center justify-center gap-2">
            <span className="material-symbols-outlined text-2xl text-brand-dark/15">
              person_off
            </span>
            <p className="text-sm text-brand-dark/30">
              Profil staf belum dibuat. Hubungi admin untuk setup.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Stat Card (internal) ──
function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-brand-border bg-white p-4">
      <div className="mb-2 flex items-center gap-2">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
          <span className="material-symbols-outlined text-base">{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-brand-dark">{value}</p>
      <p className="text-xs text-brand-dark/50">{label}</p>
    </div>
  );
}
