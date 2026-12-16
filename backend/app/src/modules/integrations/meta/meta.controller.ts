import { type Request, type Response } from "express";
import crypto from "node:crypto";
import { asyncHandler } from "../../../utils/AsyncHandler.js";
import { ApiError } from "../../../utils/AppError.js";
import { MetaAdapter } from "./meta.adapter.js";
import { prisma } from "../../../lib/prisma.js";
import { encrypt, decrypt } from "../../../lib/encryption.js";
import { env } from "../../../config/env.js";
import { redisConnection } from "../../../lib/queue.js";

export const connectMeta = asyncHandler(async (req: Request, res: Response) => {
    if (!req.tenant)
        throw new ApiError(500, "Tenant missing");

    // Generate a secure random state
    const state = crypto.randomBytes(32).toString("hex");

    // Store it in Redis for 10 minutes (600 seconds)
    await redisConnection.set(`oauth:meta:${state}`, req.tenant.businessId, "EX", 600);

    const scopes = ["pages_show_list", "pages_messaging", "pages_manage_metadata"];
    const authUrl = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${env.META_APP_ID}&redirect_uri=${env.META_REDIRECT_URI}&state=${state}&scope=${scopes.join(",")}`;

    res.json({ authUrl });
});

export const metaCallback = asyncHandler(async (req: Request, res: Response) => {
    const { code, state, error } = req.query;

    if (error) {
        return res.redirect(`${env.FRONTEND_URL}/dashboard/integrations?status=denied`);
    }

    if (!code || !state) {
        return res.redirect(`${env.FRONTEND_URL}/dashboard/integrations?status=failed`);
    }

    const locale = "en";

    // Atomically read and delete the state so it can only be used once.
    const redisKey = `oauth:meta:${state}`;
    const businessId = await redisConnection.getdel(redisKey);

    if (!businessId) {
        console.error("Invalid or expired OAuth state");
        return res.redirect(`${env.FRONTEND_URL}/dashboard/integrations?status=invalid_state`);
    }

    try {
        // Exchange code for token
        const userToken = await MetaAdapter.getAccessToken(code as string);

        // Get long-lived token
        const longUserToken = await MetaAdapter.getLongLivedUserToken(userToken);

        // Get pages
        const pages = await MetaAdapter.getUserPages(longUserToken);
        if (!pages || pages.length === 0) {
            return res.redirect(`${env.FRONTEND_URL}/dashboard/integrations?status=no_pages`);
        }

        const selectedPage = pages[0];

        // Encrypt and save
        const encryptedToken = encrypt(selectedPage.access_token);

        await prisma.socialConnection.upsert({
            where: { businessId },
            update: {
                pageId: selectedPage.id,
                pageName: selectedPage.name,
                pageAccessToken: encryptedToken,
            },
            create: {
                businessId,
                pageId: selectedPage.id,
                pageName: selectedPage.name,
                pageAccessToken: encryptedToken,
            },
        });

        try {
            await MetaAdapter.subscribeAppToPage(selectedPage.id, selectedPage.access_token);
        } catch (error) {
            console.error("Webhook subscription failed:", error);
        }

        const frontendUrl = `${env.FRONTEND_URL}/${locale}/dashboard/${businessId}/settings/integrations?status=success`;
        res.redirect(frontendUrl);
    } catch (err) {
        console.error("OAuth callback error:", err);
        const frontendUrl = `${env.FRONTEND_URL}/${locale}/dashboard/${businessId}/settings/integrations?status=error`;
        res.redirect(frontendUrl);
    }
});

export const getMetaStatus = asyncHandler(async (req: Request, res: Response) => {
    if (!req.tenant)
        throw new ApiError(500, "Tenant missing");

    const connection = await prisma.socialConnection.findUnique({
        where: { businessId: req.tenant.businessId },
        select: {
            pageId: true,
            pageName: true,
            createdAt: true,
        }
    });

    if (!connection) {
        return res.json({ isConnected: false });
    }

    return res.json({
        isConnected: true,
        pageId: connection.pageId,
        pageName: connection.pageName,
        connectedAt: connection.createdAt
    });
});

export const listMessengerContacts = asyncHandler(async (req: Request, res: Response) => {
    if (!req.tenant)
        throw new ApiError(500, "Tenant missing");

    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit)
        ? Math.min(Math.max(Math.trunc(rawLimit), 1), 100)
        : 50;

    const contacts = await prisma.messengerContact.findMany({
        where: { businessId: req.tenant.businessId },
        orderBy: { lastMessageAt: "desc" },
        take: limit,
        select: {
            id: true,
            psid: true,
            name: true,
            lastMessage: true,
            lastMessageAt: true,
        },
    });

    res.json({ data: contacts });
});

export const sendOrderLinkToContact = asyncHandler(async (req: Request, res: Response) => {
    if (!req.tenant)
        throw new ApiError(500, "Tenant missing");

    const businessId = req.tenant.businessId;
    const formId = req.params.formId as string;
    const psid = typeof req.body?.psid === "string" ? req.body.psid.trim() : "";
    const locale = req.body?.locale === "bn" ? "bn" : "en";

    if (!/^\d{1,64}$/.test(psid))
        throw new ApiError(400, "A valid Messenger customer is required");

    const form = await prisma.orderForm.findFirst({
        where: { id: formId, businessId, isActive: true },
        select: { id: true },
    });

    if (!form)
        throw new ApiError(404, "Order form not found or inactive");

    const contact = await prisma.messengerContact.findUnique({
        where: { businessId_psid: { businessId, psid } },
        select: { id: true, name: true },
    });

    if (!contact)
        throw new ApiError(404, "Messenger customer not found");

    const connection = await prisma.socialConnection.findUnique({
        where: { businessId },
    });

    if (!connection)
        throw new ApiError(400, "No Facebook Page is connected for this business");

    let formToken = await prisma.formToken.findFirst({
        where: {
            formId: form.id,
            revokedAt: null,
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
        orderBy: { createdAt: "desc" },
        select: { token: true },
    });

    if (!formToken) {
        formToken = await prisma.formToken.create({
            data: {
                formId: form.id,
                token: crypto.randomBytes(32).toString("hex"),
                expiresAt: null,
            },
            select: { token: true },
        });
    }

    const base = env.FRONTEND_URL.replace(/\/+$/, "");
    const link = `${base}/${locale}/orders/${encodeURIComponent(formToken.token)}?psid=${encodeURIComponent(psid)}`;
    const firstName = contact.name?.trim().split(/\s+/)[0] || "";
    const messageText =
        locale === "bn"
            ? `${firstName ? `হ্যালো ${firstName}!` : "হ্যালো!"} 👋 এটা আপনার অর্ডার করার ব্যক্তিগত লিংক:\n\n${link}\n\nপণ্য বেছে নিন, ডেলিভারির ঠিকানা দিন এবং সাবমিট করুন। অর্ডার নিশ্চিত হলে এখানেই আপডেট পাঠাবো।`
            : `Hi${firstName ? ` ${firstName}` : ""}! 👋 Here is your personal order link:\n\n${link}\n\nChoose your items, add your delivery details, and submit. We'll confirm your order and send updates right here.`;

    await MetaAdapter.sendMessage(decrypt(connection.pageAccessToken), psid, messageText);

    res.json({ message: "Order link sent" });
});