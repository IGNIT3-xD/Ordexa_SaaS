import { z } from "zod";

export const connectCourierSchema = z.object({
    body: z.object({
        provider: z.enum(["STEADFAST"]).default("STEADFAST"),
        apiKey: z.string().min(1, { error: "API Key is required" }),
        secretKey: z.string().min(1, { error: "Secret Key is required" }),
    }),
});
