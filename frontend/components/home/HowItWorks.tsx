"use client";

import { useTranslations } from "next-intl";
import { MapPin, Share2, ShieldCheck, Shirt, Truck } from "lucide-react";
import { SpinRingStats, type SpinRingStatInput } from "@/components/ui/SpinRingStats";

const STEP_ICONS = [Shirt, Share2, ShieldCheck, Truck, MapPin];

export const HowItWorks = () => {
    const t = useTranslations("HowItWorks");

    const stats: SpinRingStatInput[] = STEP_ICONS.map((icon, i) => ({
        title: t(`steps.step${i + 1}.title`),
        value: String(i + 1).padStart(2, "0"),
        note: t(`steps.step${i + 1}.description`),
        icon,
    }));

    return (
        <section
            id="how-it-works"
            className="main-layout z-10 pt-8 md:pt-12 scroll-mt-24 [--srs-ink:#1a1a1b] [--srs-muted:#151415ea] [--srs-btn-bg:rgba(20,20,22,0.06)] [--srs-btn-hover:rgba(20,20,22,0.1)] dark:[--srs-ink:#F5F5F0] dark:[--srs-muted:#b3b3ad] dark:[--srs-btn-bg:rgba(255,255,255,0.08)] dark:[--srs-btn-hover:rgba(255,255,255,0.14)]"
        >
            <div className="text-center">
                <h2 className="heading text-color mb-4">
                    {t.rich("heading", {
                        Anim: (chunks) => (
                            <span className="text-shimmer-orange-light dark:text-shimmer-orange-dark">
                                {chunks}
                            </span>
                        ),
                    })}
                </h2>
                <p className="para para-color">{t("subheading")}</p>
            </div>

            <SpinRingStats
                stats={stats}
                hideHeader
                className="px-0 py-0 sm:px-0 md:py-0"
                style={{ backgroundColor: "transparent",}}
            />
        </section>
    );
};
