import { type Request, type Response } from "express";
import crypto from "node:crypto";
import { env } from "../../../config/env.js";
import { prisma } from "../../../lib/prisma.js";
import { decrypt } from "../../../lib/encryption.js";
import { MetaAdapter } from "./meta.adapter.js";

// Meta calls this GET endpoint once to verify the webhook
export const verifyWebhook = (req: Request, res: Response) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === env.META_VERIFY_TOKEN) {
        console.log("✅ Meta Webhook Verified!");
        res.status(200).send(challenge);
    } else {
        res.sendStatus(403);
    }
};

const saveInboundContact = async (
    pageId: string,
    psid: string,
    text: string,
    timestamp: unknown
) => {
    const connection = await prisma.socialConnection.findFirst({
        where: { pageId },
        select: { businessId: true, pageAccessToken: true },
    });

    if (!connection) return;

    const parsedTime =
        typeof timestamp === "number" ? new Date(timestamp) : new Date();
    const lastMessageAt = Number.isNaN(parsedTime.getTime()) ? new Date() : parsedTime;
    const lastMessage = text ? text.slice(0, 500) : null;

    const existing = await prisma.messengerContact.findUnique({
        where: { businessId_psid: { businessId: connection.businessId, psid } },
        select: { id: true },
    });

    if (!existing) {
        const name = await MetaAdapter.getUserProfile(
            decrypt(connection.pageAccessToken),
            psid
        );

        await prisma.messengerContact.upsert({
            where: { businessId_psid: { businessId: connection.businessId, psid } },
            update: { pageId, lastMessage, lastMessageAt },
            create: {
                businessId: connection.businessId,
                pageId,
                psid,
                name,
                lastMessage,
                lastMessageAt,
            },
        });
        return;
    }

    await prisma.messengerContact.update({
        where: { id: existing.id },
        data: { pageId, lastMessage, lastMessageAt },
    });
};

// Meta calls this POST endpoint on every message
export const handleWebhook = async (req: any, res: Response) => {
    // 1. Verify Meta Signature
    const signature = req.headers["x-hub-signature-256"] as string;

    if (!signature) {
        console.warn("🚨 Missing Meta webhook signature");
        return res.status(401).send("Missing signature");
    }

    if (!req.rawBody) {
        console.error("Raw body not captured. Cannot verify signature.");
        return res.status(500).send("Internal server error");
    }

    const expectedSignature = `sha256=${crypto
        .createHmac("sha256", env.META_APP_SECRET)
        .update(req.rawBody)
        .digest("hex")}`;

    // Timing safe comparison prevents timing attacks
    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
        signatureBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
        // console.warn("🚨 Invalid Meta webhook signature");
        return res.status(401).send("Invalid signature");
    }

    // 2. Process the verified payload
    const body = req.body;

    if (body.object === "page") {
        for (const entry of body.entry) {
            if (!entry.messaging) continue;

            for (const webhookEvent of entry.messaging) {
                if (!webhookEvent.message) continue;

                const senderPsid = webhookEvent.sender.id;
                const pageId = webhookEvent.recipient.id;
                const messageText = webhookEvent.message.text;

                console.log(`\n\n🎯🎯🎯 [WEBHOOK] RECEIVED MESSAGE!`);
                console.log(`📱 Sender PSID: ${senderPsid}`);
                console.log(`📄 Text: "${messageText}"`);
                console.log(`🏢 Page ID: ${pageId}\n\n`);

                // Echoes are the page's own outgoing messages, not customers.
                if (webhookEvent.message.is_echo) continue;

                try {
                    await saveInboundContact(
                        pageId,
                        senderPsid,
                        messageText ?? "",
                        webhookEvent.timestamp
                    );
                } catch (error: any) {
                    console.error("❌ [WEBHOOK] Failed to save Messenger contact:", error.message);
                }
            }
        }
        res.status(200).send("EVENT_RECEIVED");
    } else {
        res.sendStatus(404);
    }
};
