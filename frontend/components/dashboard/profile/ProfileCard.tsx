"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"

import Lanyard from "./Lanyard"
import { useAuth } from "@/providers/auth-provider"

const CARD_WIDTH = 1125
const CARD_HEIGHT = 800

function roundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
) {
    const r = Math.min(radius, width / 2, height / 2)
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + width, y, x + width, y + height, r)
    ctx.arcTo(x + width, y + height, x, y + height, r)
    ctx.arcTo(x, y + height, x, y, r)
    ctx.arcTo(x, y, x + width, y, r)
    ctx.closePath()
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
    if (ctx.measureText(text).width <= maxWidth) return text
    let value = text
    while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) {
        value = value.slice(0, -1)
    }
    return `${value}…`
}

function initials(name: string, email: string) {
    const source = name?.trim() || email?.trim() || "?"
    const parts = source.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return source.slice(0, 2).toUpperCase()
}

function loadImage(url: string) {
    return new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => resolve(img)
        img.onerror = () => resolve(null)
        img.src = url
    })
}

interface ProfileCardLabels {
    verified: string
    unverified: string
    memberSince: string
    accountId: string
}

async function buildCardArtwork(
    data: {
        name: string
        email: string
        isVerified: boolean
        profilePic?: string
        createdAt?: string
        id: string
    },
    labels: ProfileCardLabels
) {
    const canvas = document.createElement("canvas")
    canvas.width = CARD_WIDTH
    canvas.height = CARD_HEIGHT
    const ctx = canvas.getContext("2d")
    if (!ctx) return ""

    const pad = 88
    const photo = data.profilePic ? await loadImage(data.profilePic) : null

    // Background
    const base = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT)
    base.addColorStop(0, "#151519")
    base.addColorStop(0.55, "#0c0c0f")
    base.addColorStop(1, "#1a1208")
    ctx.fillStyle = base
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

    const glow = ctx.createRadialGradient(
        CARD_WIDTH * 0.78,
        CARD_HEIGHT * 0.24,
        0,
        CARD_WIDTH * 0.78,
        CARD_HEIGHT * 0.24,
        CARD_WIDTH * 0.62
    )
    glow.addColorStop(0, "rgba(249, 115, 22, 0.5)")
    glow.addColorStop(0.42, "rgba(249, 115, 22, 0.12)")
    glow.addColorStop(1, "rgba(249, 115, 22, 0)")
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

    // Decorative dot grid
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)"
    for (let x = pad; x < CARD_WIDTH - pad; x += 34) {
        for (let y = pad; y < CARD_HEIGHT - pad; y += 34) {
            ctx.beginPath()
            ctx.arc(x, y, 1.2, 0, Math.PI * 2)
            ctx.fill()
        }
    }

    // Decorative arcs
    ctx.lineWidth = 2
    ctx.strokeStyle = "rgba(249, 115, 22, 0.35)"
    ctx.beginPath()
    ctx.arc(CARD_WIDTH + 40, CARD_HEIGHT * 0.5, 300, Math.PI * 0.5, Math.PI * 1.5)
    ctx.stroke()
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)"
    ctx.beginPath()
    ctx.arc(CARD_WIDTH + 40, CARD_HEIGHT * 0.5, 360, Math.PI * 0.5, Math.PI * 1.5)
    ctx.stroke()

    // Logo
    roundedRect(ctx, pad, pad, 64, 64, 18)
    ctx.fillStyle = "#f97316"
    ctx.fill()
    ctx.fillStyle = "#ffffff"
    ctx.font = "700 40px system-ui, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText("O", pad + 32, pad + 35)
    ctx.textAlign = "left"
    ctx.fillStyle = "#f8fafc"
    ctx.font = "700 30px system-ui, sans-serif"
    ctx.fillText("ORDEXA", pad + 84, pad + 34)

    // Avatar
    const avatarX = CARD_WIDTH - pad - 150
    const avatarY = CARD_HEIGHT * 0.42
    const avatarR = 150

    ctx.save()
    ctx.beginPath()
    ctx.arc(avatarX, avatarY, avatarR + 8, 0, Math.PI * 2)
    ctx.fillStyle = "rgba(249, 115, 22, 0.25)"
    ctx.fill()
    ctx.beginPath()
    ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2)
    ctx.clip()
    if (photo) {
        const scale = Math.max((avatarR * 2) / photo.width, (avatarR * 2) / photo.height)
        const w = photo.width * scale
        const h = photo.height * scale
        ctx.drawImage(photo, avatarX - w / 2, avatarY - h / 2, w, h)
    } else {
        const gradient = ctx.createLinearGradient(
            avatarX - avatarR,
            avatarY - avatarR,
            avatarX + avatarR,
            avatarY + avatarR
        )
        gradient.addColorStop(0, "#f97316")
        gradient.addColorStop(1, "#b45309")
        ctx.fillStyle = gradient
        ctx.fillRect(avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2)
        ctx.fillStyle = "#ffffff"
        ctx.font = "700 118px system-ui, sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(initials(data.name, data.email), avatarX, avatarY + 6)
        ctx.textAlign = "left"
    }
    ctx.restore()

    // Text block
    const textX = pad
    const maxTextWidth = avatarX - avatarR - textX - 40

    ctx.textBaseline = "alphabetic"
    ctx.fillStyle = "#f8fafc"
    ctx.font = "700 76px system-ui, sans-serif"
    ctx.fillText(truncate(ctx, data.name || "—", maxTextWidth), textX, CARD_HEIGHT * 0.5)

    ctx.fillStyle = "rgba(248, 250, 252, 0.68)"
    ctx.font = "400 34px system-ui, sans-serif"
    ctx.fillText(truncate(ctx, data.email, maxTextWidth), textX, CARD_HEIGHT * 0.5 + 56)

    // Verified pill
    const pillY = CARD_HEIGHT * 0.5 + 100
    const pillLabel = data.isVerified ? labels.verified : labels.unverified
    ctx.font = "600 24px system-ui, sans-serif"
    const pillTextWidth = ctx.measureText(pillLabel).width
    const pillWidth = pillTextWidth + 76
    const pillHeight = 52

    roundedRect(ctx, textX, pillY, pillWidth, pillHeight, pillHeight / 2)
    ctx.fillStyle = data.isVerified ? "rgba(34, 197, 94, 0.18)" : "rgba(148, 163, 184, 0.18)"
    ctx.fill()
    ctx.strokeStyle = data.isVerified ? "rgba(34, 197, 94, 0.5)" : "rgba(148, 163, 184, 0.4)"
    ctx.lineWidth = 1.5
    ctx.stroke()

    const dotX = textX + 28
    const dotY = pillY + pillHeight / 2
    ctx.beginPath()
    ctx.arc(dotX, dotY, 7, 0, Math.PI * 2)
    ctx.fillStyle = data.isVerified ? "#22c55e" : "#94a3b8"
    ctx.fill()

    ctx.fillStyle = data.isVerified ? "#bbf7d0" : "#cbd5e1"
    ctx.fillText(pillLabel.toUpperCase(), textX + 46, dotY + 8)

    // Footer info
    const footerY = CARD_HEIGHT - pad
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(textX, footerY - 78)
    ctx.lineTo(CARD_WIDTH - pad, footerY - 78)
    ctx.stroke()

    ctx.fillStyle = "rgba(248, 250, 252, 0.5)"
    ctx.font = "500 22px system-ui, sans-serif"
    const year = data.createdAt ? new Date(data.createdAt).getFullYear() : new Date().getFullYear()
    ctx.fillText(`${labels.memberSince} ${year}`, textX, footerY - 30)

    ctx.textAlign = "right"
    ctx.fillText(
        `${labels.accountId} · ${data.id.slice(0, 8).toUpperCase()}`,
        CARD_WIDTH - pad,
        footerY - 30
    )
    ctx.textAlign = "left"

    try {
        return canvas.toDataURL("image/jpeg", 0.92)
    } catch {
        return ""
    }
}

export function ProfileCard() {
    const t = useTranslations("Profile")
    const { user, isLoading } = useAuth()
    const [art, setArt] = useState<string | undefined>(undefined)

    useEffect(() => {
        let cancelled = false
        if (!user) {
            setArt(undefined)
            return
        }

        const labels: ProfileCardLabels = {
            verified: t("cardVerified"),
            unverified: t("cardUnverified"),
            memberSince: t("cardMemberSince"),
            accountId: t("cardAccountId"),
        }

        buildCardArtwork(user, labels).then((url) => {
            if (!cancelled && url) setArt(url)
        })

        return () => {
            cancelled = true
        }
    }, [user, t])

    return (
        <div className="space-y-2">
            <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white/40 backdrop-blur-xl dark:border-white/10 dark:bg-black/40">
                {isLoading ? (
                    <div className="flex h-95 items-center justify-center sm:h-115 lg:h-135">
                        <div className="size-10 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
                    </div>
                ) : (
                    <div className="h-95 w-full sm:h-115 lg:h-135">
                        <Lanyard
                            frontImage={art}
                            imageFit="cover"
                            cardColor="#f97316"
                            orientation="landscape"
                            finish="glossy"
                            cornerRadius={0.32}
                            size={0.58}
                            anchor="center"
                            strapLength={0.55}
                            strapColor="#111111"
                            strapWidth={0.65}
                            metal="silver"
                            gravity={1}
                            damping={0.5}
                            elasticity={0.5}
                            breeze={0.5}
                            interactive
                            intro
                        />
                    </div>
                )}
            </div>
            <p className="text-center text-xs text-muted-foreground">
                {t("cardHint")}
            </p>
        </div>
    )
}
