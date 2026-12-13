"use client"

import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"
import type { OrderStatus, OrderSubmissionStatus } from "@/hooks/useOrderSubmissions"

export const formatPrice = (value: string | number) =>
    `৳${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`

export const formatDate = (value: string) =>
    new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value))

export const formatDateTime = (value: string) =>
    new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value))

export const normalizeVariantName = (value: string | null | undefined, fallback: string) => {
    if (!value) return fallback
    const parts = value
        .split("/")
        .map((part) => part.trim())
        .filter(Boolean)
    return parts.length > 0 ? parts.join(" / ") : fallback
}

const badgeClass =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"

export function SubmissionStatusBadge({ status }: { status: OrderSubmissionStatus }) {
    const t = useTranslations("Orders")
    const label =
        status === "PENDING"
            ? t("pending")
            : status === "CONVERTED"
              ? t("converted")
              : t("rejected")
    const tone =
        status === "PENDING"
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            : status === "CONVERTED"
              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
              : "bg-red-500/10 text-red-600 dark:text-red-400"

    return <span className={cn(badgeClass, tone)}>{label}</span>
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
    const t = useTranslations("Orders")
    const label =
        status === "PENDING_CONFIRMATION"
            ? t("pendingConfirmation")
            : status === "CONFIRM"
              ? t("confirmed")
              : status === "CANCELLED"
                ? t("cancelled")
                : t("rejectedOrder")
    const tone =
        status === "PENDING_CONFIRMATION"
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            : status === "CONFIRM"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-red-500/10 text-red-600 dark:text-red-400"

    return <span className={cn(badgeClass, tone)}>{label}</span>
}
