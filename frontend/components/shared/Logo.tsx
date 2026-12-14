"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

type LogoSize = "sm" | "md" | "lg"

interface LogoIconProps {
    size?: LogoSize
    className?: string
}

interface LogoProps {
    size?: LogoSize
    showText?: boolean
    className?: string
}

const SIZE_STYLES: Record<LogoSize, { iconClass: string; dimension: number; textClass: string }> = {
    sm: {
        iconClass: "size-6",
        dimension: 24,
        textClass: "text-base md:text-lg",
    },
    md: {
        iconClass: "size-8",
        dimension: 32,
        textClass: "text-lg md:text-xl",
    },
    lg: {
        iconClass: "size-10",
        dimension: 40,
        textClass: "text-xl md:text-2xl",
    },
}

export const LogoIcon = ({ size = "md", className }: LogoIconProps) => {
    const current = SIZE_STYLES[size]

    return (
        <Image
            src="/logo.svg"
            alt="Ordexa logo"
            width={current.dimension}
            height={current.dimension}
            className={cn(
                "shrink-0 select-none object-contain",
                current.iconClass,
                className
            )}
            priority
        />
    )
}

const Logo = ({ size = "md", showText = true, className }: LogoProps) => {
    const locale = useLocale()
    const current = SIZE_STYLES[size]
    const t = useTranslations("LogoTitle")

    return (
        <Link
            href={`/${locale}`}
            aria-label="Go to homepage"
            className={cn(
                "inline-flex items-center gap-2 text-foreground transition-opacity hover:opacity-90",
                className
            )}
        >
            <LogoIcon size={size} />
            {showText ? (
                <span className={cn("font-raleway font-semibold", current.textClass)}>
                    {t('title')}
                </span>
            ) : null}
        </Link>
    )
}

export default Logo