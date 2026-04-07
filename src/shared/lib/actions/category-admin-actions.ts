"use server";

import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import {
  getAllCategoriesForAdmin,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategoryOrder,
} from "@/shared/lib/data/categories";
import {
  categoryFormSchema,
  categoryUpdateSchema,
  categoryReorderSchema,
} from "@/shared/lib/validations/category";
import { logger } from "@/shared/lib/logger";

// ══════════════════════════════════════
// Category Admin Server Actions
// ══════════════════════════════════════
// Bridge: StaffDashboard "Kategori" tab → Server Action → DAL → Prisma
// Pattern: consistent with staff-actions.ts, coupon-admin-actions.ts

type ActionResult =
  | { success: true; data?: unknown }
  | { success: false; error: string };

/** Fetch all categories with product count for admin listing */
export async function fetchCategoriesForAdmin() {
  await requireAdmin();
  const categories = await getAllCategoriesForAdmin();
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sortOrder,
    productCount: c._count.products,
  }));
}

/** Fetch single category for editing */
export async function fetchCategoryForEdit(id: string) {
  await requireAdmin();
  return getCategoryById(id);
}

/** Create new category */
export async function createCategoryAction(
  data: Record<string, unknown>
): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    const parsed = categoryFormSchema.safeParse(data);
    if (!parsed.success) {
      logger.warn("category", "CREATE_VALIDATION_FAILED", {
        issues: parsed.error.issues.map((i) => i.message),
      });
      return { success: false, error: parsed.error.issues[0].message };
    }

    const result = await createCategory(parsed.data);
    if (result.success) {
      logger.info("category", "CREATE_SUCCESS", {
        id: result.data.id,
        slug: result.data.slug,
      });
    }
    return result;
  });
}

/** Update existing category */
export async function updateCategoryAction(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    const parsed = categoryUpdateSchema.safeParse(data);
    if (!parsed.success) {
      logger.warn("category", "UPDATE_VALIDATION_FAILED", {
        categoryId: id,
        issues: parsed.error.issues.map((i) => i.message),
      });
      return { success: false, error: parsed.error.issues[0].message };
    }

    const result = await updateCategory(id, parsed.data);
    if (result.success) {
      logger.info("category", "UPDATE_SUCCESS", { categoryId: id });
    }
    return result;
  });
}

/** Delete category — blocked if products reference it */
export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    const result = await deleteCategory(id);
    if (result.success) {
      logger.info("category", "DELETE_SUCCESS", { categoryId: id });
    } else {
      logger.warn("category", "DELETE_BLOCKED", {
        categoryId: id,
        reason: result.error,
      });
    }
    return result;
  });
}

/** Bulk reorder categories */
export async function reorderCategoriesAction(
  items: { id: string; sortOrder: number }[]
): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    const parsed = categoryReorderSchema.safeParse(items);
    if (!parsed.success) {
      return { success: false, error: "Data urutan tidak valid" };
    }

    const result = await updateCategoryOrder(parsed.data);
    if (result.success) {
      logger.info("category", "REORDER_SUCCESS", {
        count: parsed.data.length,
      });
    }
    return result;
  });
}
