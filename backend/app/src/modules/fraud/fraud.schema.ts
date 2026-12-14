import { z } from "zod";

export const fraudCheckSchema = z.object({
    body: z.object({
        // Bangladesh phone regex: starts with 01, followed by 9 digits
        phone: z.string().regex(/^01[3-9]\d{8}$/, {
            message: "Invalid Bangladeshi phone number format (e.g., 01712345678)",
        }),
    }),
});

export const fraudHistorySchema = z.object({
    query: z.object({
        page: z.preprocess((val) => Number(val) || 1, z.number().int().positive()),
        limit: z.preprocess((val) => Number(val) || 10, z.number().int().positive().max(50)),
        search: z.string().optional(),
        status: z.enum(["SAFE", "RISKY"]).optional(),
    }),
});