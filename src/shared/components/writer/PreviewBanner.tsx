// ══════════════════════════════════════════════════════════════
// Preview Banner — Sticky indicator for article preview mode
// ══════════════════════════════════════════════════════════════
// Shown ONLY when writer accesses ?preview=true
// Server Component — no client-side state needed

import Link from "next/link";

type PreviewBannerProps = {
    isDraft: boolean;
    slug: string;
};

export function PreviewBanner({ isDraft, slug }: PreviewBannerProps) {
    return (
        <div
            className={`sticky top-0 z-50 flex items-center justify-between px-4 py-2.5 text-sm font-medium shadow-sm ${isDraft
                    ? "bg-amber-50 text-amber-900 border-b border-amber-200"
                    : "bg-emerald-50 text-emerald-900 border-b border-emerald-200"
                }`}
        >
            <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base">
                    {isDraft ? "edit_note" : "visibility"}
                </span>
                <span>
                    🔒 Mode Preview — Hanya Anda yang bisa melihat ini
                    {isDraft && (
                        <span className="ml-1.5 rounded bg-amber-200/60 px-1.5 py-0.5 text-xs font-semibold">
                            Draft
                        </span>
                    )}
                    {!isDraft && (
                        <span className="ml-1.5 rounded bg-emerald-200/60 px-1.5 py-0.5 text-xs font-semibold">
                            Published
                        </span>
                    )}
                </span>
            </div>
            <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium transition-colors ${isDraft
                        ? "bg-amber-200/50 hover:bg-amber-200/80 text-amber-900"
                        : "bg-emerald-200/50 hover:bg-emerald-200/80 text-emerald-900"
                    }`}
            >
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                Kembali ke Editor
            </Link>
        </div>
    );
}
