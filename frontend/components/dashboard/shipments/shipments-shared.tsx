"use client"

import { useTranslations } from "next-intl"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { PaginationMeta } from "@/hooks/useOrderSubmissions"
import type { ShipmentStatus } from "@/hooks/useShipments"

export function getPublicTrackingUrl(token: string) {
    const path = `/track/${encodeURIComponent(token)}`
    if (typeof window === "undefined") return path

    const segment = window.location.pathname.split("/").filter(Boolean)[0]
    const locale = segment === "bn" || segment === "en" ? segment : "en"
    return `${window.location.origin}/${locale}${path}`
}

const badgeClass =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
    const t = useTranslations("Shipments")
    const label =
        status === "PENDING"
            ? t("statusPending")
            : status === "BOOKED"
              ? t("statusBooked")
              : status === "IN_TRANSIT"
                ? t("statusInTransit")
                : status === "DELIVERED"
                  ? t("statusDelivered")
                  : status === "CANCELLED"
                    ? t("statusCancelled")
                    : t("statusFailed")
    const tone =
        status === "PENDING"
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            : status === "BOOKED"
              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
              : status === "IN_TRANSIT"
                ? "bg-violet-500/10 text-violet-600 dark:text-violet-400"
                : status === "DELIVERED"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-red-500/10 text-red-600 dark:text-red-400"

    return <span className={cn(badgeClass, tone)}>{label}</span>
}

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

const selectClass =
    "h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"

function getPageNumbers(page: number, totalPages: number): (number | "ellipsis")[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const pages = new Set<number>([1, 2, totalPages - 1, totalPages, page - 1, page, page + 1])
    const sorted = [...pages]
        .filter((value) => value >= 1 && value <= totalPages)
        .sort((a, b) => a - b)
    const result: (number | "ellipsis")[] = []

    sorted.forEach((value, index) => {
        if (index > 0 && value - sorted[index - 1] > 1) result.push("ellipsis")
        result.push(value)
    })

    return result
}

export function PaginationControls({
    meta,
    onPageChange,
    onLimitChange,
    namespace = "Shipments",
}: {
    meta: PaginationMeta
    onPageChange: (page: number) => void
    onLimitChange: (limit: number) => void
    namespace?: "Shipments" | "Fraud"
}) {
    const t = useTranslations(namespace)
    const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1
    const to = Math.min(meta.page * meta.limit, meta.total)
    const numbers = getPageNumbers(meta.page, meta.totalPages)

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
                {t("paginationShowing", { from, to, total: meta.total })}
            </p>
            <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    {t("pageSize")}
                    <select
                        value={meta.limit}
                        onChange={(event) => onLimitChange(Number(event.target.value))}
                        className={selectClass}
                        aria-label={t("pageSize")}
                    >
                        {PAGE_SIZE_OPTIONS.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>
                <Button
                    variant="outline"
                    size="icon"
                    disabled={meta.page <= 1}
                    onClick={() => onPageChange(meta.page - 1)}
                    aria-label={t("previous")}
                >
                    <ChevronLeft className="size-4" />
                </Button>
                {numbers.map((value, index) =>
                    value === "ellipsis" ? (
                        <span key={`ellipsis-${index}`} className="px-1 text-muted-foreground">
                            …
                        </span>
                    ) : (
                        <Button
                            key={value}
                            variant={value === meta.page ? "default" : "outline"}
                            size="icon"
                            className={value === meta.page ? "bg-orange-500" : undefined}
                            onClick={() => onPageChange(value)}
                            aria-label={t("pageNumber", { page: value })}
                            aria-current={value === meta.page ? "page" : undefined}
                        >
                            {value}
                        </Button>
                    )
                )}
                <Button
                    variant="outline"
                    size="icon"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => onPageChange(meta.page + 1)}
                    aria-label={t("next")}
                >
                    <ChevronRight className="size-4" />
                </Button>
            </div>
        </div>
    )
}
