import Image from "next/image";
import type { ArticleSpec, ArticleExpert } from "@/shared/lib/data/types/article";
import { sanitizeHtml } from "@/shared/lib/utils/sanitize";

type ArticleBodyProps = {
  content: string;
  specs: ArticleSpec[];
  expert: ArticleExpert;
};

function SpecsGrid({ specs }: { specs: ArticleSpec[] }) {
  return (
    <div className="bg-muted/50 border-border/10 mb-10 rounded-xl border p-6" id="specs">
      <div className="border-border/5 mb-6 flex items-center justify-between border-b pb-3">
        <h3 className="text-foreground font-serif text-xl italic">Technical Specifications</h3>
        <span className="material-symbols-outlined text-muted-foreground/30">tune</span>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {specs.map((s, i) => (
          <div
            key={i}
            className="bg-background border-border/5 flex flex-col items-center gap-2 rounded-lg border p-4 text-center shadow-sm"
          >
            <span className="material-symbols-outlined text-accent text-2xl">{s.icon}</span>
            <span className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase">
              {s.label}
            </span>
            <span className="text-foreground text-sm leading-tight font-semibold">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExpertProfile({ expert }: { expert: ArticleExpert }) {
  return (
    <div className="bg-muted border-accent/20 relative overflow-hidden rounded-xl border p-8">
      <div className="bg-accent/5 absolute top-0 right-0 h-48 w-48 translate-x-1/2 -translate-y-1/2 rounded-full" />
      <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-[auto_1fr]">
        <Image
          src={expert.avatar}
          alt={`Portrait of ${expert.name}`}
          width={96}
          height={96}
          className="border-background mx-auto shrink-0 rounded-full border-4 object-cover shadow-md md:mx-0"
        />
        <div className="text-center md:text-left">
          <div className="bg-foreground text-background mb-2 inline-block rounded px-2 py-1 text-[10px] font-bold tracking-wider">
            {expert.badge}
          </div>
          <h4 className="text-foreground mb-1 font-serif text-2xl font-bold">{expert.name}</h4>
          <p className="text-accent mb-3 text-xs font-medium tracking-wider uppercase">
            {expert.title}
          </p>
          <p className="text-muted-foreground text-sm leading-relaxed">{expert.bio}</p>
        </div>
      </div>
    </div>
  );
}

/** Parse HTML content and render as React elements with proper styling */
function ArticleContent({ html }: { html: string }) {
  return (
    <div
      className="article-content"
      style={{
        fontSize: "1.0625rem",
        lineHeight: "1.8",
        color: "hsl(var(--muted-foreground))",
      }}
      // Defense-in-depth: content already sanitized at DAL write layer
      // (article-write.ts → sanitizeArticleFields), re-sanitized here
      // as render-layer safety net against future bypass vectors.
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}

export default function ArticleBody({ content, specs, expert }: ArticleBodyProps) {
  return (
    <article className="bg-background border-border/5 rounded-2xl border p-8 shadow-sm lg:p-10">
      {specs.length > 0 && <SpecsGrid specs={specs} />}
      <ArticleContent html={content} />
      <div className="bg-border/10 my-10 flex h-px w-full items-center justify-center">
        <span className="bg-background text-accent px-4 font-serif text-lg italic">BMJ.</span>
      </div>
      <ExpertProfile expert={expert} />
    </article>
  );
}
