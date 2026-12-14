import { prisma } from "../../lib/prisma.js";
import { FraudAdapter } from "./fraud.adapter.js";

export class FraudService {
    static async checkPhone(businessId: string, phone: string) {
        // Check cache (results are valid for 24 hours)
        const existingCheck = await prisma.fraudCheck.findUnique({
            where: { businessId_phone: { businessId, phone } },
        });

        if (existingCheck) {
            const hoursSinceCheck = (Date.now() - existingCheck.createdAt.getTime()) / (1000 * 60 * 60);
            if (hoursSinceCheck < 24) {
                return {
                    score: existingCheck.score,
                    status: existingCheck.status,
                    data: existingCheck.data,
                    cached: true
                };
            }
        }

        // Call API if not cached
        const result = await FraudAdapter.checkPhoneNumber(phone);

        // Save to cache
        await prisma.fraudCheck.upsert({
            where: { businessId_phone: { businessId, phone } },
            update: {
                score: result.score,
                status: result.status,
                data: result.data,
                createdAt: new Date(),
            },
            create: {
                businessId,
                phone,
                score: result.score,
                status: result.status,
                data: result.data,
            },
        });

        return { ...result, cached: false };
    }

    static async getRecentChecks(
        businessId: string,
        page = 1,
        limit = 10,
        search?: string,
        status?: "SAFE" | "RISKY"
    ) {
        const skip = (page - 1) * limit;

        // Build the dynamic filter
        const whereClause = {
            businessId,
            ...(status && { status }),
            ...(search && {
                phone: { contains: search },
            }),
        };

        const [checks, total] = await Promise.all([
            prisma.fraudCheck.findMany({
                where: whereClause,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.fraudCheck.count({ where: whereClause }),
        ]);

        return {
            data: checks,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}