"use client"

import { useTranslations } from "next-intl"
import { AlertTriangle, CheckCircle2, ShieldQuestion } from "lucide-react"

import { cn } from "@/lib/utils"
import type { FraudCheckData, FraudStatus } from "@/hooks/useFraud"

const badgeClass =
    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"

const statusTone: Record<FraudStatus, string> = {
    SAFE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    RISKY: "bg-red-500/10 text-red-600 dark:text-red-400",
    FAILED: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
}

export function FraudStatusBadge({ status }: { status: FraudStatus }) {
    const t = useTranslations("Fraud")
    const label =
        status === "SAFE"
            ? t("statusSafe")
            : status === "RISKY"
              ? t("statusRisky")
              : t("statusFailed")
    const Icon =
        status === "SAFE" ? CheckCircle2 : status === "RISKY" ? AlertTriangle : ShieldQuestion

    return (
        <span className={cn(badgeClass, statusTone[status])}>
            <Icon className="size-3.5" />
            {label}
        </span>
    )
}

export function FraudScoreRing({ score, status }: { score: number; status: FraudStatus }) {
    const t = useTranslations("Fraud")
    const clamped = Math.max(0, Math.min(100, score))
    const ringColor =
        status === "RISKY" ? "#ef4444" : status === "SAFE" ? "#10b981" : "#f59e0b"

    return (
        <div
            className="relative grid size-28 shrink-0 place-items-center rounded-full"
            style={{
                background: `conic-gradient(${ringColor} ${clamped}%, color-mix(in srgb, currentColor 10%, transparent) 0)`,
            }}
            role="img"
            aria-label={t("scoreAria", { score: clamped })}
        >
            <div className="grid size-[86px] place-items-center rounded-full bg-background">
                <div className="text-center">
                    <p className="font-raleway text-2xl font-semibold tabular-nums leading-none">
                        {clamped}
                    </p>
                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        {t("scoreOutOf")}
                    </p>
                </div>
            </div>
        </div>
    )
}

export function FraudSummaryStats({ data }: { data: FraudCheckData }) {
    const t = useTranslations("Fraud")

    const stats = [
        { label: t("totalParcels"), value: data.totalParcels },
        { label: t("deliveredParcels"), value: data.deliveredParcels },
        { label: t("cancelledParcels"), value: data.cancelledParcels },
        { label: t("successRate"), value: `${Math.round(Number(data.successRate))}%` },
        { label: t("cancelRate"), value: `${Math.round(Number(data.cancelRate))}%` },
    ]

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
                <div
                    key={stat.label}
                    className="rounded-xl border border-black/10 bg-background/60 px-3 py-2 dark:border-white/10"
                >
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {stat.label}
                    </p>
                    <p className="font-raleway text-lg font-semibold tabular-nums">{stat.value}</p>
                </div>
            ))}
        </div>
    )
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

function humanize(key: string) {
    return key
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
}

const labelKeys = ["name", "courier", "provider", "title", "service", "gateway"]

function collectStats(record: Record<string, unknown>) {
    return Object.entries(record)
        .filter(([, value]) => !isRecord(value) && !Array.isArray(value))
        .filter(([key]) => !labelKeys.includes(key))
        .map(([key, value]) => ({
            label: humanize(key),
            value: typeof value === "number" ? value : String(value),
        }))
}

interface BreakdownGroup {
    label: string
    stats: { label: string; value: string | number }[]
}

function buildBreakdown(raw: unknown): BreakdownGroup[] {
    if (Array.isArray(raw)) {
        return raw
            .map((entry, index) => {
                if (!isRecord(entry)) return null
                const labelKey = labelKeys.find((key) => typeof entry[key] === "string")
                const label = labelKey ? String(entry[labelKey]) : `#${index + 1}`
                const stats = collectStats(entry)
                return stats.length > 0 ? { label, stats } : null
            })
            .filter((group): group is BreakdownGroup => group !== null)
    }

    if (isRecord(raw)) {
        return Object.entries(raw)
            .map(([key, value]) => {
                if (isRecord(value)) {
                    const stats = collectStats(value)
                    return stats.length > 0 ? { label: humanize(key), stats } : null
                }
                if (typeof value === "number" || typeof value === "string") {
                    return { label: humanize(key), stats: [{ label: "", value }] }
                }
                return null
            })
            .filter((group): group is BreakdownGroup => group !== null)
    }

    return []
}

export function FraudBreakdown({ raw }: { raw?: unknown }) {
    const t = useTranslations("Fraud")
    const groups = buildBreakdown(raw)

    if (groups.length === 0) return null

    return (
        <details className="group rounded-xl border border-black/10 dark:border-white/10">
            <summary className="cursor-pointer select-none px-4 py-2.5 text-sm font-medium">
                {t("breakdownTitle")}
            </summary>
            <div className="space-y-3 border-t border-black/10 px-4 py-3 dark:border-white/10">
                {groups.map((group, index) => (
                    <div key={`${group.label}-${index}`} className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {group.label}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {group.stats.map((stat, statIndex) => (
                                <span key={`${stat.label}-${statIndex}`} className="text-sm">
                                    {stat.label ? `${stat.label}: ` : ""}
                                    <span className="font-medium tabular-nums">{stat.value}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </details>
    )
}
