import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { cacheTag, cacheLife } from "next/cache";
import { logCacheMiss, invalidate } from "@/shared/lib/cache-debug";
import { CACHE_TAGS } from "@/shared/lib/cache-tags";
import { logger } from "@/shared/lib/logger";
import type { CategoryFormInput, CategoryUpdateInput } from "@/shared/lib/validations/category";

// ══════════════════════════════════════
// Category Data Access Layer
// ══════════════════════════════════════
// Rule #2:  All Prisma calls live here.
// Rule #3:  Every query uses explicit `select`.
// Rule #5:  $transaction for multi-table writes.

// ── READS ──

/** Cached categories — revalidate daily (categories rarely change) */
export async function getCachedCategories() {
  "use cache";
  cacheTag(CACHE_TAGS.CATEGORIES);
  cacheLife("days");
  logCacheMiss(CACHE_TAGS.CATEGORIES);

  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, slug: true, description: true },
  });
}

/** All categories with product count — for admin listing */
export async function getAllCategoriesForAdmin() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      sortOrder: true,
      _count: { select: { products: true } },
    },
  });
}

/** Single category by ID — for admin edit */
export async function getCategoryById(id: string) {
  return prisma.category.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      sortOrder: true,
    },
  });
}

// ── WRITES ──

/** Deterministic slug generator — same strategy as products.ts.
 *  base → base-1 → base-2 → ... → base-20 → random fallback. */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function generateUniqueCategorySlug(name: string): Promise<string> {
  const baseSlug = generateSlug(name);
  let slug = baseSlug;

  for (let i = 1; i <= 20; i++) {
    const exists = await prisma.category.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!exists) return slug;
    slug = `${baseSlug}-${i}`;
  }

  // Fallback: random 4-char suffix
  const randomSuffix = Math.random().toString(36).slice(2, 6);
  return `${baseSlug}-${randomSuffix}`;
}

/** Create new category with unique slug.
 *  Slug auto-generated from name — admin never inputs slug directly. */
export async function createCategory(
  data: CategoryFormInput
): Promise<{ success: true; data: { id: string; slug: string; name: string } } | { success: false; error: string }> {
  try {
    const slug = await generateUniqueCategorySlug(data.name);

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        sortOrder: data.sortOrder ?? 0,
      },
      select: { id: true, slug: true, name: true },
    });

    invalidate(CACHE_TAGS.CATEGORIES, "createCategory");
    return { success: true, data: category };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false, error: "Nama kategori sudah digunakan" };
    }
    throw error;
  }
}

/** Update existing category.
 *  Slug is NOT regenerated on name change (SEO stability).
 *  Products already linking to this category remain unaffected. */
export async function updateCategory(
  id: string,
  data: CategoryUpdateInput
): Promise<{ success: true; data: { id: string; name: string } } | { success: false; error: string }> {
  try {
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description || null }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
      select: { id: true, name: true },
    });

    invalidate(CACHE_TAGS.CATEGORIES, "updateCategory");
    // Products cache also needs bust — category name shown on PDP/listing
    invalidate(CACHE_TAGS.PRODUCTS, "updateCategory");
    return { success: true, data: category };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return { success: false, error: "Kategori tidak ditemukan" };
      }
    }
    throw error;
  }
}

/** Delete category — FK safety enforced.
 *  BLOCKS deletion if any products reference this category.
 *  This is a business rule, not just a DB constraint. */
export async function deleteCategory(
  id: string
): Promise<{ success: true } | { success: false; error: string }> {
  // FK guard: count products before attempting delete
  const productCount = await prisma.product.count({
    where: { categoryId: id },
  });

  if (productCount > 0) {
    logger.warn("category", "DELETE_BLOCKED_FK", {
      categoryId: id,
      productCount,
    });
    return {
      success: false,
      error: `Tidak bisa dihapus — ${productCount} produk menggunakan kategori ini. Pindahkan produk ke kategori lain terlebih dahulu.`,
    };
  }

  try {
    await prisma.category.delete({ where: { id } });
    invalidate(CACHE_TAGS.CATEGORIES, "deleteCategory");

    logger.info("category", "DELETED", { categoryId: id });
    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return { success: false, error: "Kategori tidak ditemukan" };
      }
    }
    throw error;
  }
}

/** Batch update sort order — atomic transaction.
 *  All-or-nothing: if any update fails, entire batch rolls back. */
export async function updateCategoryOrder(
  items: { id: string; sortOrder: number }[]
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    await prisma.$transaction(
      items.map((item) =>
        prisma.category.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );

    invalidate(CACHE_TAGS.CATEGORIES, "updateCategoryOrder");
    return { success: true };
  } catch (error) {
    logger.error("category", "REORDER_FAILED", {
      error: error instanceof Error ? error.message : String(error),
    });
    return { success: false, error: "Gagal mengubah urutan kategori" };
  }
}
