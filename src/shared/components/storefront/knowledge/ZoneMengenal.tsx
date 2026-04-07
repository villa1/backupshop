"use client";

import Link from "next/link";
import Image from "next/image";
import type { KnowledgeZoneMengenalData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeZoneMengenalData };

export function ZoneMengenal({ data }: Props) {
  return (
    <section className="bg-brand-bg px-4 py-8 md:px-0 md:py-0" id="mengenal">
      {/* Mobile header */}
      <div className="mb-4 flex items-center gap-2 pl-1 md:hidden">
        <span className="text-foreground/20 font-serif text-xl italic">{data.sectionNumber}</span>
        <h2 className="text-foreground font-serif text-xl">{data.sectionTitle}</h2>
      </div>

      {/* Desktop header */}
      <div className="mb-6 hidden md:block">
        <div className="flex items-baseline gap-3">
          <span className="text-foreground/20 font-serif text-2xl italic">{data.sectionNumber}</span>
          <h2 className="text-foreground font-serif text-2xl">{data.sectionTitle}</h2>
        </div>
        <span className="text-2xs text-muted-foreground ml-10 font-bold tracking-[0.2em] uppercase">
          {data.sectionSubtitle}
        </span>
      </div>

      {/* Featured Card */}
      <Link
        href="/knowledge/taksonomi-araceae"
        className="bg-card shadow-soft border-border group mb-4 flex flex-col overflow-hidden rounded-xl border"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <Image
            src={data.featuredImage}
            alt={data.featuredImageAlt}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <span className="bg-primary text-primary-foreground text-3xs absolute top-3 right-3 rounded px-2 py-0.5 font-bold tracking-wider uppercase shadow-sm">
            {data.featuredBadge}
          </span>
        </div>
        <div className="flex flex-col justify-center p-4 md:p-5">
          <h3 className="text-foreground group-hover:text-accent mb-1.5 font-serif text-lg leading-snug transition-colors">
            {data.featuredTitle}
          </h3>
          <p className="text-muted-foreground mb-3 line-clamp-2 text-xs leading-relaxed">
            {data.featuredDesc}
          </p>
          <div className="border-border flex w-full items-center gap-2 border-t pt-2">
            <div className="border-border relative h-6 w-6 overflow-hidden rounded-full border">
              <Image
                src={data.featuredImage}
                alt={data.featuredAuthor}
                width={24}
                height={24}
                className="object-cover"
              />
            </div>
            <span className="text-2xs text-foreground/70 font-bold tracking-wide uppercase">
              {data.featuredAuthor}
            </span>
          </div>
        </div>
      </Link>

      {/* Sub-category links */}
      <div className="space-y-3">
        <div className="hidden space-y-2 md:block">
          {data.subLinks.map((item, i: number) => (
            <a
              key={i}
              href="#"
              className="border-border hover:border-accent text-foreground hover:text-accent block border-l-2 py-2 pl-4 font-serif text-sm transition-colors"
            >
              {item.title}
            </a>
          ))}
        </div>
        <div className="space-y-3 md:hidden">
          {data.subLinks.map((item, i: number) => (
            <a
              key={i}
              href="#"
              className="bg-card shadow-soft border-border flex items-center gap-3 rounded-xl border p-3"
            >
              <div className="bg-muted text-foreground flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full">
                <span className="material-symbols-outlined text-xl">{item.icon}</span>
              </div>
              <h4 className="text-foreground font-serif text-sm leading-tight">{item.title}</h4>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
