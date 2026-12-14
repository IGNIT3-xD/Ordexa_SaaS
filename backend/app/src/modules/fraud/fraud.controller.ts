import { type Request, type Response } from "express";
import { asyncHandler } from "../../utils/AsyncHandler.js";
import { ApiError } from "../../utils/AppError.js";
import { FraudService } from "./fraud.service.js";

export const manualFraudCheck = asyncHandler(async (req: Request, res: Response) => {
    if (!req.tenant)
        throw new ApiError(500, "Tenant missing");

    const { phone } = req.body;

    if (!phone) {
        throw new ApiError(400, "Phone number is required");
    }

    const result = await FraudService.checkPhone(
        req.tenant.businessId,
        phone
    );

    res.json(result);
});

export const getFraudHistory = asyncHandler(async (req: Request, res: Response) => {
    if (!req.tenant)
        throw new ApiError(500, "Tenant missing");

    const { page, limit, search, status } = (req as any).validatedQuery;

    const result = await FraudService.getRecentChecks(
        req.tenant.businessId,
        page,
        limit,
        search,
        status
    );

    res.json(result);
});