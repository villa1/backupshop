"use server";

import { productFormSchema, productUpdateSchema } from "@/shared/lib/validations/product";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
  ReferentialIntegrityError,
} from "@/shared/lib/data/products";
import type { ReferentialIntegrityCode } from "@/shared/lib/data/products";

/** Code → User-facing message map (extensible per entity) */
const FK_ERROR_MESSAGES: Record<ReferentialIntegrityCode, string> = {
  CURATOR_NOT_FOUND: "Kurator yang dipilih tidak valid atau sudah dihapus",
  CATEGORY_NOT_FOUND: "Kategori yang dipilih tidak valid atau sudah dihapus",
  PRODUCT_NOT_FOUND: "Produk yang dipilih tidak ditemukan",
};

import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import { logger } from "@/shared/lib/logger";
import { normalizeProductInput } from "@/shared/lib/normalizers/product-input";
import type { ErrorType } from "@/shared/lib/data/types/action-result";

type ActionResult =
  | { success: true; data?: { id: string; slug: string } }
  | { success: false; error: string; errorType?: ErrorType };

// ── Phase 6.1: All actions wrapped in logger.withTraceId ──
// Every log within a single request lifecycle shares the same traceId.
// This enables full request reconstruction in production logs.

export async function createProductAction(
  input: unknown,
  imageUrls: { url: string; alt: string }[]
): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    // Normalisasi input di boundary — single source: normalizers/product-input.ts
    const parsed = productFormSchema.safeParse(normalizeProductInput(input));
    if (!parsed.success) {
      logger.warn("product", "CREATE_VALIDATION_FAILED", {
        issues: parsed.error.issues.map((i) => i.message),
      });
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Data tidak valid",
        errorType: "VALIDATION" as ErrorType,
      };
    }

    try {
      const result = await createProduct(parsed.data, imageUrls);
      if (result.success) {
        logger.info("product", "CREATE_SUCCESS", {
          id: result.data.id,
          slug: result.data.slug,
        });
      } else {
        logger.warn("product", "CREATE_DOMAIN_ERROR", { error: result.error });
      }
      return result;
    } catch (error) {
      // FK existence violation → clear user message
      if (error instanceof ReferentialIntegrityError) {
        logger.warn("data_integrity", "INVALID_FOREIGN_KEY_ATTEMPT", {
          code: error.code,
          field: error.field,
          value: error.value,
          action: "CREATE",
        });
        return {
          success: false,
          error: FK_ERROR_MESSAGES[error.code],
          errorType: "VALIDATION" as ErrorType,
        };
      }
      logger.error("product", "CREATE_INFRA_ERROR", {
        error: error instanceof Error ? error.message : String(error),
      });
      return { success: false, error: "Gagal membuat produk", errorType: "INFRA" as ErrorType };
    }
  });
}

export async function updateProductAction(
  id: string,
  input: unknown,
  imageUrls?: { url: string; alt: string }[]
): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    // Normalisasi input di boundary — single source: normalizers/product-input.ts
    const parsed = productUpdateSchema.safeParse(normalizeProductInput(input));
    if (!parsed.success) {
      logger.warn("product", "UPDATE_VALIDATION_FAILED", {
        productId: id,
        issues: parsed.error.issues.map((i) => i.message),
      });
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Data tidak valid",
        errorType: "VALIDATION" as ErrorType,
      };
    }

    try {
      const result = await updateProduct(id, parsed.data, imageUrls);
      if (result.success) {
        logger.info("product", "UPDATE_SUCCESS", { productId: id });
      } else {
        logger.warn("product", "UPDATE_DOMAIN_ERROR", { productId: id, error: result.error });
      }
      return result;
    } catch (error) {
      // FK existence violation → clear user message
      if (error instanceof ReferentialIntegrityError) {
        logger.warn("data_integrity", "INVALID_FOREIGN_KEY_ATTEMPT", {
          code: error.code,
          field: error.field,
          value: error.value,
          action: "UPDATE",
          productId: id,
        });
        return {
          success: false,
          error: FK_ERROR_MESSAGES[error.code],
          errorType: "VALIDATION" as ErrorType,
        };
      }
      logger.error("product", "UPDATE_INFRA_ERROR", {
        productId: id,
        error: error instanceof Error ? error.message : String(error),
      });
      return { success: false, error: "Gagal mengupdate produk", errorType: "INFRA" as ErrorType };
    }
  });
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();
    const result = await deleteProduct(id);
    if (result.success) {
      logger.info("product", "DELETE_SUCCESS", { productId: id });
    } else {
      logger.warn("product", "DELETE_DOMAIN_ERROR", { productId: id, error: result.error });
    }
    return result;
  });
}

export async function updateStockAction(id: string, stock: number): Promise<ActionResult> {
  return logger.withTraceId(logger.generateTraceId(), async () => {
    await requireAdmin();

    if (!Number.isFinite(stock) || stock < 0) {
      logger.warn("product", "STOCK_VALIDATION_FAILED", {
        productId: id,
        receivedValue: String(stock),
      });
      return { success: false, error: "Stok harus berupa angka positif", errorType: "VALIDATION" as ErrorType };
    }

    await updateProductStock(id, Math.floor(stock));
    logger.info("product", "STOCK_UPDATED", { productId: id, newStock: Math.floor(stock) });
    return { success: true };
  });
}
