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
    maxAge: 15 * 60 * 1000,
};

// Older builds stored the refresh cookie under /api/auth. Browsers prefer the
// more specific path when duplicate names exist, so a stale legacy cookie can
// shadow the current "/" cookie and make silent refresh fail. Clear both.
const LEGACY_AUTH_PATH = "/api/auth";

const clearLegacyAuthCookies = (res: Response) => {
    res.clearCookie("accessToken", { ...cookieOptions, path: LEGACY_AUTH_PATH });
    res.clearCookie("refreshToken", { ...cookieOptions, path: LEGACY_AUTH_PATH });
};

const clearAuthCookies = (res: Response) => {
    res.clearCookie("accessToken", { ...cookieOptions, path: "/" });
    res.clearCookie("refreshToken", { ...cookieOptions, path: "/" });
    clearLegacyAuthCookies(res);
};

// Read every refreshToken value the browser sent (duplicates included) instead
// of trusting cookie-parser, which only keeps the first occurrence.
const readRefreshTokens = (req: Request): string[] => {
    const tokens = new Set<string>();
    const add = (value: unknown) => {
        if (typeof value !== "string") return;
        const trimmed = value.trim();
        if (trimmed) tokens.add(trimmed);
    };

    add(req.cookies?.refreshToken);

    const header = req.headers.cookie;
    if (header) {
        for (const part of header.split(";")) {
            const separator = part.indexOf("=");
            if (separator === -1) continue;
            if (part.slice(0, separator).trim() !== "refreshToken") continue;

            const rawValue = part.slice(separator + 1).trim();
            try {
                add(decodeURIComponent(rawValue));
            } catch {
                add(rawValue);
            }
        }
    }

    return [...tokens];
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
    clearLegacyAuthCookies(res);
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
    const tokens = readRefreshTokens(req);
    if (typeof req.body?.refreshToken === "string" && req.body.refreshToken.trim()) {
        tokens.push(req.body.refreshToken.trim());
    }

    // Revoke every session referenced by the browser's cookies (including
    // legacy-path duplicates). Logout is idempotent.
    for (const token of tokens) {
        await AuthService.logout(token);
    }

    clearAuthCookies(res);

    res.json({ message: "Logged out successfully" });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
    const tokens = readRefreshTokens(req);

    if (tokens.length === 0) {
        throw new ApiError(401, "No refresh token provided");
    }

    let result: { newAccessToken: string; refreshToken: string } | null = null;

    // Try every refresh cookie value in case duplicates from different paths
    // were sent. The first one backed by a live session wins.
    for (const token of tokens) {
        try {
            result = await AuthService.refresh(token);
            break;
        } catch {
            continue;
        }
    }

    if (!result) {
        // Dead session (expired/revoked): clear cookies so the frontend
        // middleware stops treating this browser as logged in — otherwise it
        // bounces forever between dashboard and login.
        clearAuthCookies(res);
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    clearLegacyAuthCookies(res);
    res.cookie("accessToken", result.newAccessToken, accessTokenOptions);
    res.cookie("refreshToken", result.refreshToken, refreshTokenOptions);

    res.json({ message: "Token refreshed" });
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