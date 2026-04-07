import { notFound } from "next/navigation";
import { PAGE_REGISTRY, SECTION_LABELS, type PageKey } from "@/shared/lib/schemas/page-registry";
import { getPageContentForAdmin } from "@/shared/lib/data/page-content";
import { SectionEditor } from "@/shared/components/admin/PagesEditor/SectionEditor";
import Link from "next/link";

export default async function PageEditorPage({ params }: { params: Promise<{ pageKey: string }> }) {
  const { pageKey } = await params;

  const page = PAGE_REGISTRY[pageKey as PageKey];
  if (!page) notFound();

  // Fetch current content from DB (not cached — admin sees fresh data)
  const result = await getPageContentForAdmin(page.dbKey);
  const content = (result?.content ?? {}) as Record<string, unknown>;
  const updatedAt = result?.updatedAt?.toISOString() ?? null;

  const sectionKeys = Object.keys(page.registry);

  return (
    <div className="max-w-3xl">
      {/* Breadcrumb */}
      <div className="text-brand-dark/50 mb-6 flex items-center gap-2 text-sm">
        <Link href="/pages" className="hover:text-brand-accent">
          Pages Settings
        </Link>
        <span>→</span>
        <span className="text-brand-dark font-medium">{page.label}</span>
      </div>

      <h1 className="text-brand-dark mb-1 text-2xl font-bold">{page.label}</h1>
      <p className="text-brand-dark/60 mb-8 text-sm">{page.description}</p>

      {/* Section Editors */}
      <div className="space-y-4">
        {sectionKeys.map((sectionKey) => (
          <SectionEditor
            key={sectionKey}
            pageKey={pageKey}
            sectionKey={sectionKey}
            label={SECTION_LABELS[sectionKey] ?? sectionKey}
            currentData={content[sectionKey] as Record<string, unknown> | undefined}
            updatedAt={updatedAt}
          />
        ))}
      </div>

      {/* Preview link */}
      <div className="border-brand-border mt-8 border-t pt-6">
        <Link
          href={pageKey === "homepage" ? "/" : `/${page.dbKey.replace("-page", "")}`}
          target="_blank"
          className="text-brand-accent inline-flex items-center gap-2 text-sm hover:underline"
        >
          <span className="material-symbols-outlined text-base">open_in_new</span>
          Preview halaman di website
        </Link>
      </div>
    </div>
  );
}
