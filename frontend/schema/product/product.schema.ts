import { z } from "zod";

const optionalText = z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined));

export const variantInputSchema = z.object({
    sku: optionalText,
    size: optionalText,
    color: optionalText,
    price: z.coerce.number().positive({ error: "Price must be greater than 0" }),
    stock: z.coerce.number().int().min(0, { error: "Stock cannot be negative" }),
});

export const createProductSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2, { error: "Product name is required" }),
        description: optionalText,
        variants: z
            .array(variantInputSchema)
            .min(1, { error: "At least one variant is required" }),
    }),
});

export const updateProductSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2, { error: "Product name is required" }),
        description: z.string().trim().optional(),
        status: z.enum(["ACTIVE", "ARCHIVED"]).optional(),
    }),
});

export const addVariantSchema = z.object({
    body: variantInputSchema,
});

export const updateVariantSchema = z.object({
    body: z.object({
        sku: z.string().trim().optional(),
        size: z.string().trim().optional(),
        color: z.string().trim().optional(),
        price: z.coerce.number().positive({ error: "Price must be greater than 0" }),
    }),
});

export const adjustStockSchema = z.object({
    body: z.object({
        quantity: z.coerce
            .number()
            .int({ error: "Quantity must be a whole number" })
            .refine((value) => value !== 0, { error: "Quantity cannot be zero" }),
        reason: z.string().trim().min(2, { error: "Reason is required" }),
    }),
});
