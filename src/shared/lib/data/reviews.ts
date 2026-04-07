import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { Prisma } from "@prisma/client";
import { cacheTag, cacheLife } from "next/cache";
import { logCacheMiss } from "@/shared/lib/cache-debug";
import { CACHE_TAGS } from "@/shared/lib/cache-tags";

// ══════════════════════════════════════
// Review Data Access Layer
// ══════════════════════════════════════
// Rule #13: Handles P2002 (duplicate user+product review).

// ── READS ──

/** Get reviews for a product */
export async function getReviewsByProduct(productId: string) {
  return prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      rating: true,
      title: true,
      comment: true,
      photos: true,
      isVerified: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });
}

/** Get average rating and count — uses Prisma aggregate */
export async function getAverageRating(productId: string) {
  const result = await prisma.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: { rating: true },
  });
  return {
    average: result._avg.rating ?? 0,
    count: result._count.rating,
  };
}
// ── TESTIMONIALS (derived from Review model) ──

/** Max testimonials to cache — single cache key avoids fragmentation */
const TESTIMONIALS_CACHE_MAX = 10;

/**
 * Raw cached testimonials — fetches up to CACHE_MAX.
 * UI-level limit is applied via .slice() at the view-model layer.
 * This prevents cache key explosion when CMS limit changes.
 */
async function getCachedTestimonials() {
  "use cache";
  cacheTag(CACHE_TAGS.REVIEWS, CACHE_TAGS.TESTIMONIALS);
  cacheLife("minutes");
  logCacheMiss(CACHE_TAGS.REVIEWS, "testimonials");

  return prisma.review.findMany({
    where: {
      rating: { gte: 4 },
      comment: { not: "" },
      isVerified: true,
    },
    orderBy: { createdAt: "desc" },
    take: TESTIMONIALS_CACHE_MAX,
    select: {
      id: true,
      rating: true,
      title: true,
      comment: true,
      createdAt: true,
      user: { select: { name: true } },
      product: {
        select: { name: true, slug: true },
      },
    },
  });
}

/**
 * Homepage testimonials view-model — maps DB reviews to UI shape.
 * Centralizes transform logic in data layer (not page).
 *
 * @param limit - CMS-controlled display count (default 6)
 */
export async function getHomepageTestimonials(limit: number = 6) {
  const rows = await getCachedTestimonials();

  return rows.slice(0, limit).map((r) => ({
    id: r.id,
    name: r.user.name ?? "Pelanggan",
    company: null as string | null,
    avatar: null as string | null,
    rating: r.rating,
    text: r.title ? `${r.title} — ${r.comment}` : r.comment,
    plant: r.product
      ? { name: r.product.name, slug: r.product.slug }
      : null,
  }));
}

// ── WRITES ──

/** Create a review — returns null if user already reviewed this product (P2002) */
export async function createReviewInDb(data: {
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  comment: string;
  photos?: string[];
}) {
  try {
    return await prisma.review.create({
      data: {
        productId: data.productId,
        userId: data.userId,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        photos: data.photos && data.photos.length > 0 ? data.photos : undefined,
      },
      select: { id: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return null; // Already reviewed — caller handles messaging
    }
    throw error;
  }
}

// ── ADMIN ──

/** Get all reviews for admin moderation — includes product and user info */
export async function getAllReviewsForAdmin() {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      rating: true,
      title: true,
      comment: true,
      photos: true,
      isVerified: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      product: { select: { name: true, slug: true } },
    },
  });
}

/** Delete review by ID — admin moderation */
export async function deleteReviewInDb(reviewId: string) {
  try {
    await prisma.review.delete({ where: { id: reviewId } });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return false;
    }
    throw error;
  }
}

/** Toggle review verified status */
export async function toggleReviewVerified(reviewId: string) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { isVerified: true },
  });
  if (!review) return null;

  return prisma.review.update({
    where: { id: reviewId },
    data: { isVerified: !review.isVerified },
    select: { id: true, isVerified: true },
  });
}
