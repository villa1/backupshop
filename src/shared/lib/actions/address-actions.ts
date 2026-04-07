"use server";
import { getCurrentUser } from "@/shared/lib/auth/auth-helpers";
import {
  getAddressesByUser,
  createAddressInDb,
  updateAddressInDb,
  deleteAddressInDb,
  setDefaultAddressInDb,
} from "@/shared/lib/data/addresses";
import type { ActionState } from "./types";
import { addressSchema, type AddressInput } from "@/shared/lib/validations/address";
import { Prisma } from "@prisma/client";
import { logger } from "@/shared/lib/logger";

// ── READS ──

export async function getAddresses() {
  const user = await getCurrentUser();
  if (!user) return [];

  return getAddressesByUser(user.id!);
}

// ── CHECKOUT DTO MAPPING (server-only) ──

import type { Address as CheckoutAddress } from "@/shared/components/storefront/checkout/types";

function mapToCheckoutAddress(
  a: Awaited<ReturnType<typeof getAddressesByUser>>[number]
): CheckoutAddress {
  return {
    id: a.id,
    label: a.label,
    recipient_name: a.recipientName,
    phone: a.phone,
    address_line_1: a.streetAddress,
    address_line_2: a.district || undefined,
    city: a.city,
    province: a.province,
    postal_code: a.postalCode,
    is_default: a.isDefault,
  };
}

/** Returns addresses pre-mapped to checkout DTO shape. */
export async function getCheckoutAddresses(): Promise<CheckoutAddress[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  const raw = await getAddressesByUser(user.id!);
  return raw.map(mapToCheckoutAddress);
}

// ── MUTATIONS ──

export async function createAddress(
  data: AddressInput
): Promise<ActionState<{ id: string }> & { address?: { id: string } }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Anda harus login terlebih dahulu" };

  const parsed = addressSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  try {
    // Map Zod schema fields to DAL expected fields
    const { addressLine1, addressLine2, ...rest } = parsed.data;
    const newAddress = await createAddressInDb(user.id!, {
      ...rest,
      streetAddress: addressLine1,
      district: addressLine2,
    });
    return { success: true, data: newAddress, address: newAddress };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false, error: "Alamat dengan label ini sudah ada" };
    }
    logger.error("address", "CREATE_FAILED", { error: error instanceof Error ? error.message : "Unknown" });
    return { success: false, error: "Gagal menyimpan alamat" };
  }
}

export async function updateAddress(id: string, data: Partial<AddressInput>): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Anda harus login terlebih dahulu" };
  if (!id) return { success: false, error: "ID alamat tidak valid" };

  try {
    await updateAddressInDb(id, user.id!, data);
    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { success: false, error: "Alamat tidak ditemukan" };
    }
    logger.error("address", "UPDATE_FAILED", { error: error instanceof Error ? error.message : "Unknown" });
    return { success: false, error: "Gagal memperbarui alamat" };
  }
}

export async function deleteAddress(id: string): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Anda harus login terlebih dahulu" };
  if (!id) return { success: false, error: "ID alamat tidak valid" };

  try {
    await deleteAddressInDb(id, user.id!);
    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { success: false, error: "Alamat tidak ditemukan" };
    }
    logger.error("address", "DELETE_FAILED", { error: error instanceof Error ? error.message : "Unknown" });
    return { success: false, error: "Gagal menghapus alamat" };
  }
}

export async function setDefaultAddress(id: string): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Anda harus login terlebih dahulu" };
  if (!id) return { success: false, error: "ID alamat tidak valid" };

  try {
    await setDefaultAddressInDb(id, user.id!);
    return { success: true };
  } catch (error) {
    logger.error("address", "SET_DEFAULT_FAILED", { error: error instanceof Error ? error.message : "Unknown" });
    return { success: false, error: "Gagal mengatur alamat default" };
  }
}
