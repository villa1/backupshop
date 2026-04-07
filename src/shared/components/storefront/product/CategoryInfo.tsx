interface CategoryInfoProps {
  name?: string | null;
  description?: string | null;
}

export default function CategoryInfo({ name, description }: CategoryInfoProps) {
  if (!name || !description) return null;

  return (
    <div className="border-brand-border relative mt-4 mb-4 overflow-hidden rounded-[24px] border bg-white p-5 shadow-soft md:mt-8 md:p-8">
      <div className="bg-brand-accent/10 absolute -top-12 -right-12 h-32 w-32 rounded-full blur-2xl" />
      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex items-center gap-2 md:block">
          <span className="text-lg md:hidden">📖</span>
          <h3 className="text-brand-dark font-serif text-base font-bold md:text-2xl">
            <span className="hidden md:inline">📖 </span>Tentang Tanaman {name}
          </h3>
        </div>
        <p className="text-brand-dark/70 max-w-4xl text-xs leading-relaxed md:text-sm">
          {description}
        </p>
      </div>
    </div>
  );
}
