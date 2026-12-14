import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Ordexa — Sell on Facebook. Manage on Ordexa.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const [hindSiliguriRegular, hindSiliguriBold] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/HindSiliguri-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/HindSiliguri-Bold.ttf")),
]);

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const isBn = locale === "bn";

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: "80px",
                    background: "linear-gradient(135deg, #0f0f13 0%, #1c1005 100%)",
                    color: "#fff",
                    fontFamily: "Hind Siliguri",
                }}
            >
                <div style={{ fontSize: 32, color: "#FF6900", fontWeight: 700, marginBottom: 24 }}>
                    Ordexa
                </div>
                <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.25, marginBottom: 24 }}>
                    {isBn
                        ? "ফেসবুকে সেল করুন, অর্ডেক্সায় ম্যানেজ করুন"
                        : "Sell on Facebook. Manage on Ordexa."}
                </div>
                <div style={{ fontSize: 28, color: "#a3a3a3", maxWidth: 900, lineHeight: 1.5 }}>
                    {isBn
                        ? "অর্ডার ফর্ম, ফ্রড চেক, স্টেডফাস্ট বুকিং এবং মেসেঞ্জার আপডেট — এক ড্যাশবোর্ডে।"
                        : "Order forms, fraud checks, Steadfast booking, and Messenger updates — one dashboard."}
                </div>
            </div>
        ),
        {
            ...size,
            fonts: [
                {
                    name: "Hind Siliguri",
                    data: hindSiliguriRegular,
                    style: "normal",
                    weight: 400,
                },
                {
                    name: "Hind Siliguri",
                    data: hindSiliguriBold,
                    style: "normal",
                    weight: 700,
                },
            ],
        }
    );
}
