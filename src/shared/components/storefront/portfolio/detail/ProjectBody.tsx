import { sanitizeHtml } from "@/shared/lib/utils/sanitize";

type ProjectBodyProps = {
  description: string | null;
  content: string | null;
  challenge: string | null;
  solution: string | null;
  result: string | null;
};

export default function ProjectBody({
  description,
  content,
  challenge,
  solution,
  result,
}: ProjectBodyProps) {
  const hasNarrative = challenge || solution || result;

  return (
    <div className="space-y-8">
      {/* Description */}
      {description && <p className="text-brand-dark/80 text-base leading-relaxed">{description}</p>}

      {/* Rich text content (TipTap HTML) */}
      {content && (
        <div
          className="prose prose-brand max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
        />
      )}

      {/* Structured narrative sections */}
      {hasNarrative && (
        <div className="grid grid-cols-1 gap-6">
          {challenge && (
            <div className="rounded-2xl bg-red-50/50 p-6">
              <div className="mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-red-500">warning</span>
                <h3 className="text-brand-dark font-serif text-lg">Tantangan</h3>
              </div>
              <p className="text-brand-dark/70 text-sm leading-relaxed">{challenge}</p>
            </div>
          )}
          {solution && (
            <div className="rounded-2xl bg-blue-50/50 p-6">
              <div className="mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-500">lightbulb</span>
                <h3 className="text-brand-dark font-serif text-lg">Solusi</h3>
              </div>
              <p className="text-brand-dark/70 text-sm leading-relaxed">{solution}</p>
            </div>
          )}
          {result && (
            <div className="rounded-2xl bg-green-50/50 p-6">
              <div className="mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-green-500">check_circle</span>
                <h3 className="text-brand-dark font-serif text-lg">Hasil</h3>
              </div>
              <p className="text-brand-dark/70 text-sm leading-relaxed">{result}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
