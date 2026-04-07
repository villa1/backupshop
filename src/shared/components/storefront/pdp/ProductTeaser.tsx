import MaterialIcon from "./MaterialIcon";

interface ProductTeaserProps {
  teaser?: string | null;
}

const FALLBACK = "Tanaman eksotis berkualitas tinggi yang dibudidayakan dengan penuh perhatian.";

export default function ProductTeaser({ teaser }: ProductTeaserProps) {
  const text = teaser?.trim() || FALLBACK;

  return (
    <div className="from-primary/5 via-background to-primary/10 border-border rounded-xl border bg-gradient-to-br p-4">
      <p className="text-foreground line-clamp-2 text-sm leading-relaxed">
        <MaterialIcon name="format_quote" size={14} className="text-primary/40 mr-1 inline" />
        {text}
      </p>
    </div>
  );
}
