"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Check } from "lucide-react"

import PixelCard from "@/components/shared/PixelCard"
import PrimaryButton from "@/components/shared/PrimaryButton"
import SecondaryButton from "@/components/shared/SecondaryButton"

export function useIsDark() {
    const { resolvedTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => setMounted(true), [])

    return mounted ? resolvedTheme === "dark" : true
}

export interface PricingCardPlan {
    id: string
    name: string
    price: string
    period: string
    description: string
    features: string[]
    popular: boolean
    showSave: boolean
    colors: string[]
    glowColor: string
}

export interface PricingCardAction {
    label: string
    variant?: "primary" | "secondary"
    href?: string
    onClick?: React.MouseEventHandler<HTMLElement>
    disabled?: boolean
}

interface PricingCardProps {
    plan: PricingCardPlan
    action: PricingCardAction
    isDark: boolean
    index?: number
    popularLabel: string
    saveLabel: string
}

export function PricingCard({
    plan,
    action,
    isDark,
    index = 0,
    popularLabel,
    saveLabel,
}: PricingCardProps) {
    const Button = action.variant === "secondary" ? SecondaryButton : PrimaryButton

    return (
        <PixelCard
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
                            {popularLabel}
                        </span>
                    )}
                </div>

                <h3 className="font-raleway text-lg font-semibold text-color">{plan.name}</h3>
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
                            {saveLabel}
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

                <Button
                    btnText={action.label}
                    href={action.href}
                    onClick={action.onClick}
                    isDisable={action.disabled}
                    className="mt-5 w-full *:w-full"
                />
            </div>
        </PixelCard>
    )
}
