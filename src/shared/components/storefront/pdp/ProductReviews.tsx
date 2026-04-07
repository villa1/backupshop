"use client";

import MaterialIcon from "./MaterialIcon";
import { Button } from "@/shared/ui/button";
import { useState } from "react";
import Image from "next/image";
import ReviewForm from "./ReviewForm";

interface ReviewData {
  name: string;
  date: string;
  rating: number;
  text: string;
  helpful: number;
  verified: boolean;
  avatar: string;
  photos?: string[];
}

interface RatingDistribution {
  stars: number;
  count: number;
}

interface ProductReviewsProps {
  plantId: string;
  isLoggedIn?: boolean;
  hasPurchased?: boolean;
  reviews?: ReviewData[];
  avgRating?: number;
  totalReviews?: number;
  distribution?: RatingDistribution[];
}

function StarRow({ count, size = 16 }: { count: number; size?: number }) {
  return (
    <div className="flex gap-0.5" aria-hidden="true">
      {[...Array(5)].map((_, i) => (
        <MaterialIcon
          key={i}
          name="star"
          filled={i < count}
          className={i < count ? "text-accent" : "text-border"}
          size={size}
        />
      ))}
    </div>
  );
}

export default function ProductReviews({
  plantId,
  isLoggedIn,
  hasPurchased,
  reviews,
  avgRating,
  totalReviews,
  distribution,
}: ProductReviewsProps) {
  const [helpfulClicked, setHelpfulClicked] = useState<Set<number>>(new Set());
  const displayReviews = reviews || [];
  const displayAvg = avgRating || 0;
  const displayTotal = totalReviews || 0;
  const displayDist = distribution || [];

  const toggleHelpful = (idx: number) => {
    setHelpfulClicked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div>
      {/* Section heading */}
      <div className="mb-4 flex items-start gap-3">
        <div className="bg-accent/15 border-accent/25 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          <MaterialIcon name="star" filled className="text-accent" size={20} />
        </div>
        <div>
          <span className="text-accent flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
            <span className="bg-accent h-1.5 w-1.5 rounded-full" />
            Social Proof
          </span>
          <h2 className="text-foreground mt-0.5 font-serif text-2xl font-bold">Ulasan Pelanggan</h2>
        </div>
      </div>

      <section
        className="bg-card border-border relative overflow-hidden rounded-2xl border shadow-sm"
        aria-label="Ulasan pelanggan"
      >
        <div className="from-accent via-primary/40 h-1 bg-gradient-to-r to-transparent" />

        {/* Rating Summary */}
        <header className="p-6 pb-0">
          <div className="mb-5 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-accent/5 border-accent/15 relative shrink-0 overflow-hidden rounded-xl border px-5 py-3 text-center">
                <div className="from-accent/10 to-primary/5 pointer-events-none absolute inset-0 bg-gradient-to-br via-transparent" />
                <p className="text-foreground relative font-serif text-4xl leading-none font-bold">
                  {displayAvg}
                </p>
                <StarRow count={Math.round(displayAvg)} size={14} />
                <p className="text-muted-foreground relative mt-1 text-[10px] font-semibold tracking-wider uppercase">
                  {displayTotal} ulasan
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-accent/30 text-accent hover:bg-accent hover:text-accent-foreground hover:border-accent gap-1.5 rounded-xl text-xs"
            >
              <MaterialIcon name="rate_review" size={14} />
              Tulis Ulasan
            </Button>
          </div>

          {/* Distribution Bars */}
          <div className="border-border space-y-1.5 border-b pb-6">
            {displayDist.map(({ stars, count }) => {
              const pct = displayTotal > 0 ? (count / displayTotal) * 100 : 0;
              return (
                <div key={stars} className="flex items-center gap-2.5">
                  <span className="text-foreground w-3 shrink-0 text-right text-[11px] font-bold">
                    {stars}
                  </span>
                  <MaterialIcon name="star" filled size={11} className="text-accent shrink-0" />
                  <div className="bg-secondary h-2 flex-1 overflow-hidden rounded-full">
                    <div
                      className="from-accent to-primary/60 h-full rounded-full bg-gradient-to-r transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-muted-foreground w-5 shrink-0 text-[11px]">{count}</span>
                </div>
              );
            })}
          </div>
        </header>

        {displayReviews.length > 0 ? (
          <div className="divide-border divide-y">
            {displayReviews.map((review, idx) => (
              <article key={idx} className="hover:bg-secondary/30 p-6 transition-colors">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary text-primary-foreground ring-primary/20 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-wide ring-2">
                      {review.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-foreground text-[13px] font-bold">{review.name}</p>
                        {review.verified && (
                          <span className="text-primary bg-primary/10 border-primary/15 inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase">
                            <MaterialIcon name="verified" filled size={9} />
                            Verified
                          </span>
                        )}
                      </div>
                      <time className="text-muted-foreground/60 text-[10px] tracking-wider uppercase">
                        {review.date}
                      </time>
                    </div>
                  </div>
                  <StarRow count={review.rating} size={14} />
                </header>
                <p className="text-foreground/65 mt-3 text-[13px] leading-[1.7]">{review.text}</p>
                {review.photos && review.photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {review.photos.map((photoUrl, photoIdx) => (
                      <div
                        key={photoIdx}
                        className="border-border h-16 w-16 overflow-hidden rounded-lg border"
                      >
                        <Image
                          src={photoUrl}
                          alt={`Review foto ${photoIdx + 1}`}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
                <footer className="mt-3 flex items-center gap-3">
                  <button
                    onClick={() => toggleHelpful(idx)}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors ${helpfulClicked.has(idx) ? "text-primary bg-primary/10 border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-secondary hover:border-border border-transparent"}`}
                    aria-label={`Tandai membantu`}
                  >
                    <MaterialIcon name="thumb_up" size={13} filled={helpfulClicked.has(idx)} />
                    Membantu ({review.helpful + (helpfulClicked.has(idx) ? 1 : 0)})
                  </button>
                  <button className="text-muted-foreground/50 hover:text-foreground hover:bg-secondary flex items-center gap-1 rounded-full px-2 py-1.5 text-[11px] transition-colors">
                    <MaterialIcon name="flag" size={12} />
                    Laporkan
                  </button>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <MaterialIcon
              name="rate_review"
              size={40}
              className="text-muted-foreground/30 mx-auto mb-3"
            />
            <p className="text-muted-foreground text-sm font-medium">
              Belum ada ulasan untuk produk ini
            </p>
            <p className="text-muted-foreground/60 mt-1 text-xs">
              Jadilah yang pertama memberikan ulasan!
            </p>
          </div>
        )}

        <footer className="border-border bg-secondary/30 border-t px-6 py-4 text-center">
          <button className="text-primary inline-flex items-center gap-1.5 text-[13px] font-bold hover:underline">
            Lihat Semua {displayTotal} Ulasan
            <MaterialIcon name="arrow_forward" size={16} />
          </button>
        </footer>

        {/* Review Form */}
        <div className="border-border border-t p-6">
          <ReviewForm
            plantId={plantId}
            isLoggedIn={isLoggedIn ?? false}
            hasPurchased={hasPurchased ?? false}
          />
        </div>

        <div className="pointer-events-none absolute right-3 bottom-3 opacity-[0.03]">
          <MaterialIcon name="reviews" size={72} className="text-accent" />
        </div>
      </section>
    </div>
  );
}
