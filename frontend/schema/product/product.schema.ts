import { z } from "zod";

const variantSchema = z.object({
    sku: z.string().optional(),
    size: z.string().optional(),
    color: z.string().optional(),
    price: z.coerce.number().positive({ error: "Price must be positive" }),
    stock: z.coerce.number().int().min(0, { error: "Stock cannot be negative" }),
});

export const createProductSchema = z.object({
    body: z.object({
        name: z.string().min(2, { error: "Product name is required" }),
        description: z.string().optional(),
        // Because form-data sends arrays as strings, we preprocess and parse it
        variants: z.preprocess(
            (val) => {
                if (typeof val === "string") {
                    try {
                        return JSON.parse(val);
                    } catch (e) {
                        return val;
                    }
                }
                return val;
            },
            z.array(variantSchema).min(1, { error: "At least one variant is required" })
        ),
    }),
});