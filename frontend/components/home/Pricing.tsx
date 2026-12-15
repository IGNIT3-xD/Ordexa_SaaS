"use client"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { PricingCard, useIsDark } from "@/components/pricing/PricingCard"
import { cn } from "@/lib/utils"

export const Pricing = () => {
    const t = useTranslations("Pricing")
    const isDark = useIsDark()

    const [isYearly, setIsYearly] = useState(false)

    const plans = [
        {
            id: "free",
            name: t("free.name"),
            price: t("free.price"),
            period: t("free.period"),
            description: t("free.description"),
            features: t.raw("free.features") as string[],
            cta: t("free.cta"),
            popular: false,
            showSave: false,
            colors: ["#3f3f46", "#52525b", "#71717a"],
            glowColor: isDark ? "#a1a1aa" : "#71717a",
        },
        {
            id: "pro",
            name: t("monthlyPlan.name"),
            price: isYearly ? t("yearlyPlan.price") : t("monthlyPlan.price"),
            period: isYearly ? t("yearlyPlan.period") : t("monthlyPlan.period"),
            description: t("monthlyPlan.description"),
            features: t.raw("monthlyPlan.features") as string[],
            cta: t("monthlyPlan.cta"),
            popular: true,
            showSave: isYearly,
            colors: ["#FF6900", "#f97316", "#fb923c"],
            glowColor: "#f97316",
        },
        {
            id: "enterprise",
            name: t("yearlyPlan.name"),
            price: t("yearlyPlan.price"),
            period: t("yearlyPlan.period"),
            description: t("yearlyPlan.description"),
            features: t.raw("yearlyPlan.features") as string[],
            cta: t("yearlyPlan.cta"),
            popular: false,
            showSave: false,
            colors: ["#312e81", "#4338ca", "#6366f1"],
            glowColor: "#6366f1",
        },
    ];

    return (
        <section id="pricing" className="main-layout py-8 md:py-12 scroll-mt-24">
            <div className="mb-12 text-center">
                <h2 className="heading text-color mb-4">
                    {t.rich("heading", {
                        Anim: (chunks) => (
                            <span className="text-shimmer-orange-light dark:text-shimmer-orange-dark">
                                {chunks}
                            </span>
                        ),
                    })}
                </h2>
                <p className="para-color para">{t("subheading")}</p>
            </div>

            {/* Billing period toggle */}
            <div className="mb-10 flex justify-center">
                <div
                    role="group"
                    aria-label={`${t("monthly")} / ${t("yearly")}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/60 p-1 backdrop-blur"
                >
                    <button
                        type="button"
                        onClick={() => setIsYearly(false)}
                        aria-pressed={!isYearly}
                        className={cn(
                            "cursor-pointer rounded-full px-4 py-1.5 font-raleway text-sm font-medium transition",
                            !isYearly
                                ? "bg-orange-500 text-white shadow-sm"
                                : "text-color hover:opacity-75"
                        )}
                    >
                        {t("monthly")}
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsYearly(true)}
                        aria-pressed={isYearly}
                        className={cn(
                            "cursor-pointer flex items-center gap-1.5 rounded-full px-4 py-1.5 font-raleway text-sm font-medium transition",
                            isYearly
                                ? "bg-orange-500 text-white shadow-sm"
                                : "text-color hover:opacity-75"
                        )}
                    >
                        {t("yearly")}
                        <span
                            className={cn(
                                "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                                isYearly
                                    ? "bg-white/25 text-white"
                                    : "bg-primary/15 text-primary"
                            )}
                        >
                            {t("save")}
                        </span>
                    </button>
                </div>
            </div>

            {/* Pricing cards */}
            <div className="flex flex-wrap items-stretch justify-center gap-6">
                {plans.map((plan, index) => (
                    <PricingCard
                        key={plan.id}
                        plan={plan}
                        isDark={isDark}
                        index={index}
                        popularLabel={t("popular")}
                        saveLabel={t("save")}
                        action={{
                            label: plan.cta,
                            variant: plan.popular ? "primary" : "secondary",
                            href: "/auth/register",
                        }}
                    />
                ))}
            </div>
        </section>
    )
}
