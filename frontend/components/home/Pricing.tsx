"use client"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import PixelCard from "../shared/PixelCard"
import PrimaryButton from "../shared/PrimaryButton"
import SecondaryButton from "../shared/SecondaryButton"
import { cn } from "@/lib/utils"

export const Pricing = () => {
    const t = useTranslations("Pricing")
    const { resolvedTheme } = useTheme()

    const [mounted, setMounted] = useState(false)
    const [isYearly, setIsYearly] = useState(false)

    useEffect(() => setMounted(true), [])

    const isDark = mounted ? resolvedTheme === "dark" : true;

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
                            "rounded-full px-4 py-1.5 font-raleway text-sm font-medium transition",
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
                            "flex items-center gap-1.5 rounded-full px-4 py-1.5 font-raleway text-sm font-medium transition",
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
                    <PixelCard
                        key={plan.id}
                        colors={plan.colors}
                        glowColor={plan.glowColor}
                        shape="square"
                        origin="pointer"
                        gap={5}
                        pixelSize={2}
                        speed={35}
                        revealDuration={600}
                        spotlight={0.5}
                        glow={0.5}
                        opacity={plan.popular ? 0.8 : 0.5}
                        fade={0.7}
                        trigger={plan.popular ? "always" : "hover"}
                        radius={24}
                        clickPulse
                        intro
                        introDelay={index * 150}
                        theme={isDark ? "dark" : "light"}
                        style={{ height: 440 }}
                    >
                        <div className="flex h-full w-full flex-col p-5">
                            <div className="mb-3 flex h-5 justify-center">
                                {plan.popular && (
                                    <span className="rounded-full bg-primary px-2.5 py-0.5 font-raleway text-[10px] font-medium text-white">
                                        {t("popular")}
                                    </span>
                                )}
                            </div>

                            <h3 className="font-raleway text-lg font-semibold text-color">
                                {plan.name}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed para-color">
                                {plan.description}
                            </p>

                            <div className="mt-4 flex w-full items-baseline gap-1.5">
                                <span className="font-raleway text-[2rem] leading-none font-semibold tabular-nums text-color">
                                    {plan.price}
                                </span>
                                <span className="text-xs para-color">{plan.period}</span>
                                {plan.showSave && (
                                    <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                        {t("save")}
                                    </span>
                                )}
                            </div>

                            <ul className="mt-4 flex-1 space-y-1.5">
                                {plan.features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-start gap-2 text-xs leading-snug para-color"
                                    >
                                        <Check
                                            aria-hidden
                                            className="mt-0.5 size-3.5 shrink-0 text-primary"
                                            strokeWidth={2.5}
                                        />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            {plan.popular ? (
                                <PrimaryButton
                                    btnText={plan.cta}
                                    href="/auth/register"
                                    className="mt-5 w-full *:w-full"
                                />
                            ) : (
                                <SecondaryButton
                                    btnText={plan.cta}
                                    href="/auth/register"
                                    className="mt-5 w-full *:w-full"
                                />
                            )}
                        </div>
                    </PixelCard>
                ))}
            </div>
        </section>
    )
}
