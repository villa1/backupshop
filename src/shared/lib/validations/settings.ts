import { z } from "zod";

// ══════════════════════════════════════════════════════════════
// Site Settings Validation Schemas
// ══════════════════════════════════════════════════════════════
// Settings use a key-value pattern: each key maps to a Json value.
// The schemas below define valid shapes for each known setting key.

/** Valid top-level setting keys */
export const SETTING_KEYS = [
    "shop",
    "shipping",
    "payment",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

// ── Per-key value shapes ──

const shopValueSchema = z.object({
    name: z.string().min(1, "Nama toko wajib diisi").max(100),
    email: z.string().email("Format email tidak valid").max(100),
    phone: z.string().min(1, "Nomor telepon wajib diisi").max(30),
    address: z.string().min(1, "Alamat wajib diisi").max(255),
});

const shippingValueSchema = z.object({
    couriers: z.string().min(1, "Kurir aktif wajib diisi").max(255),
    freeThreshold: z.string().min(1, "Batas gratis ongkir wajib diisi").max(100),
    insurance: z.string().min(1, "Status asuransi wajib diisi").max(100),
});

const paymentValueSchema = z.object({
    banks: z.string().min(1, "Metode bank wajib diisi").max(255),
    ewallets: z.string().min(1, "Metode e-wallet wajib diisi").max(255),
});

/** Registry mapping each key to its value validator */
export const SETTING_VALUE_SCHEMAS: Record<SettingKey, z.ZodType<unknown>> = {
    shop: shopValueSchema,
    shipping: shippingValueSchema,
    payment: paymentValueSchema,
};

/** Schema for the update action input */
export const updateSettingSchema = z.object({
    key: z.enum(SETTING_KEYS, { message: "Key pengaturan tidak valid" }),
    value: z.record(z.string(), z.string()),
});

export type UpdateSettingInput = z.infer<typeof updateSettingSchema>;

// ── Type exports for UI consumption ──

export type ShopSettings = z.infer<typeof shopValueSchema>;
export type ShippingSettings = z.infer<typeof shippingValueSchema>;
export type PaymentSettings = z.infer<typeof paymentValueSchema>;

/** Default values — used for initial seed and as fallback */
export const SETTING_DEFAULTS: Record<SettingKey, Record<string, string>> = {
    shop: {
        name: "Bumi Mekarsari Jaya",
        email: "bumimekarsarijaya@gmail.com",
        phone: "081586664516",
        address: "Cipanas, Cianjur, Jawa Barat 43253",
    },
    shipping: {
        couriers: "JNE, SiCepat, J&T",
        freeThreshold: "Min. Rp 1.000.000",
        insurance: "Aktif (otomatis)",
    },
    payment: {
        banks: "BCA, Mandiri, BNI",
        ewallets: "GoPay, OVO, DANA",
    },
};
