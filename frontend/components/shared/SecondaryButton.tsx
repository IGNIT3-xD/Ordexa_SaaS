"use client"

import SpecularButton from "../ui/SpecularButton"
import { useTheme } from "next-themes"
import { MouseEventHandler, useEffect, useState } from "react"

interface SecondaryButtonProps {
    btnText: string
    href?: string
    className?: string
    type?: "button" | "reset" | "submit",
    isDisable?: boolean
    onClick?: MouseEventHandler<HTMLElement>
}

export default function SecondaryButton({ btnText, href, className, isDisable, onClick, type }: SecondaryButtonProps) {
    const { resolvedTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => setMounted(true), [])

    const isDark = mounted ? resolvedTheme === "dark" : true;

    return (
        <div className={className}>
            <SpecularButton
                href={href}
                size="sm"
                radius={20}
                tint={isDark ? "#F5F5F0" : "#000000"}
                tintOpacity={isDark ? 0.1 : 0.09}
                textColor={isDark ? "#ffffff" : "#000"}
                lineColor="#FFF"
                baseColor={isDark ? "#a3a3a3" : "#525252"}
                intensity={1.2}
                idleIntensity={0.5}
                shineSize={8}
                shineFade={30}
                thickness={1.5}
                glow={1}
                followMouse
                proximity={250}
                className="font-raleway"
                onClick={onClick}
                disabled={isDisable}
                type={type}
            >
                {btnText}
            </SpecularButton>
        </div>
    )
}