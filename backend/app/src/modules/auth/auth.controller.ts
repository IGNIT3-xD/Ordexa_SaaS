import { type Request, type Response } from "express";
import { AuthService } from "./auth.service.js";
import { asyncHandler } from "../../utils/AsyncHandler.js";
import { ApiError } from "../../utils/AppError.js";
import { env } from "../../config/env.js";

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production", // Only send over HTTPS in production
    // Lax (not Strict) so cookies are sent on top-level navigations such as
    // the OAuth redirect back from Facebook. State-changing requests (POST,
    // PATCH, DELETE) still don't send them cross-site, so CSRF is covered.
    sameSite: "lax" as const,
};

const accessTokenOptions = {
    ...cookieOptions,
    maxAge: 24 * 60 * 60 * 1000,
};

const refreshTokenOptions = {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    // Path "/" so the frontend middleware can see the refresh cookie on page
    // navigations (not just /api/auth calls) and let expired-access sessions
    // through to silent-refresh instead of bouncing to login at 15 minutes.
    path: "/",
};

export const register = asyncHandler(async (req: Request, res: Response) => {
    // req.body is safely parsed by Zod middleware
    const { email, password, name } = req.body;

    const result = await AuthService.register({
        email,
        password,
        name,
        profilePicBuffer: req.file?.buffer,
    });

    res.status(201).json(result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await AuthService.login({ email, password });

    // Attach cookies to the response
    res.cookie("accessToken", result.accessToken, accessTokenOptions);
    res.cookie("refreshToken", result.refreshToken, refreshTokenOptions);

    // Send only the user object in the response body
    res.json({ user: result.user });
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const { email, code } = req.body

    const result = await AuthService.verifyEmail(email, code);

    res.json(result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
        throw new ApiError(400, "Refresh token required");
    }

    await AuthService.logout(refreshToken);

    // Clear the cookies (paths must match how they were set)
    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });

    res.json({ message: "Logged out successfully" });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        throw new ApiError(401, "No refresh token provided");
    }

    try {
        const result = await AuthService.refresh(refreshToken);

        // Set new cookies
        res.cookie("accessToken", result.newAccessToken, accessTokenOptions);
        res.cookie("refreshToken", result.newRefreshToken, refreshTokenOptions);

        res.json({ message: "Token refreshed" });
    } catch (error) {
        // Dead session (expired/revoked/rotated): clear both cookies so the
        // frontend middleware stops treating this browser as logged in —
        // otherwise it bounces forever between dashboard and login.
        res.clearCookie("accessToken", { path: "/" });
        res.clearCookie("refreshToken", { path: "/" });
        throw error;
    }
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    const result = await AuthService.forgotPassword(email);
    res.json(result);
});

export const verifyResetCode = asyncHandler(async (req: Request, res: Response) => {
    const { email, code } = req.body;

    const { resetToken } = await AuthService.verifyResetCode(email, code);

    res.cookie("resetToken", resetToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 10 * 60 * 1000, // 10 minutes (matches the JWT expiry)
        path: "/api/auth/reset-password", // Only send to this specific route
    });

    res.json({ message: "Code verified. You may now set a new password." });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { newPassword } = req.body;
    const userId = (req as any).userId;

    const result = await AuthService.resetPassword(userId, newPassword);

    // Clear the reset token cookie
    res.clearCookie("resetToken", { path: "/api/auth/reset-password" });

    res.json(result);
});