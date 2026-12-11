import { z } from "zod";

export const createBusinessSchema = z.object({
    body: z.object({
        name: z.string().min(2, { error: "Business name must be at least 2 characters" }),
        slug: z
            .string()
            .min(3, { error: "Slug must be at least 3 characters" })
            .regex(/^[a-z0-9-]+$/, { error: "Slug can only contain lowercase letters, numbers, and hyphens" }),
    }),
});

export const updateBusinessSchema = z.object({
    body: z.object({
        name: z.string().min(2, { error: "Business name must be at least 2 characters" }).optional(),
        slug: z
            .string()
            .min(3, { error: "Slug must be at least 3 characters" })
            .regex(/^[a-z0-9-]+$/, { error: "Slug can only contain lowercase letters, numbers, and hyphens" })
            .optional(),
        currency: z.enum(["BDT", "EUR", "USD"]).optional(),
        timezone: z.string().optional(),
    }),
});

export const inviteUserSchema = z.object({
    body: z.object({
        email: z.email({ error: "Valid email required" }),
        role: z.enum(["MANAGER", "STAFF"], { error: "Role must be MANAGER or STAFF" }),
    }),
});

export const updateMemberRoleSchema = z.object({
    body: z.object({
        role: z.enum(["MANAGER", "STAFF"], {
            error: "Role must be either MANAGER or STAFF"
        }),
    }),
});