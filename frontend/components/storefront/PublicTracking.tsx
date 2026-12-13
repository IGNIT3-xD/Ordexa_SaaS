"use client"

import { useTranslations } from "next-intl"
import { Package, Truck } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
    formatDateTime,
    normalizeVariantName,
} from "@/components/dashboard/orders/orders-shared"
import { ShipmentStatusBadge } from "@/components/dashboard/shipments/shipments-shared"
import { usePublicTracking } from "@/hooks/useShipments"

export function PublicTracking({ token }: { token: string }) {
    const t = useTranslations("Shipments")
    const { data, isLoading, isError } = usePublicTracking(token)

    if (isLoading) {
        return (
            <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
                <div className="space-y-3">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-9 w-64 max-w-full" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <Skeleton className="h-72 w-full rounded-2xl" />
            </main>
        )
    }

    if (isError || !data) {
        return (
            <main className="flex min-h-svh items-center justify-center px-4 py-10">
                <div className="w-full max-w-md space-y-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
                    <p className="font-semibold text-destructive">{t("trackingLoadError")}</p>
                    <p className="text-sm text-muted-foreground">{t("trackingLoadErrorDesc")}</p>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-svh">
            <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
                <header className="space-y-3">
                    <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                        <Truck className="size-5" />
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                            {t("trackingTitle")}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {data.orderNumber}
                        </h1>
                        <ShipmentStatusBadge status={data.status} />
                    </div>
                    <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                        <span className="inline-flex items-center rounded-full bg-muted px-3 py-1">
                            {t("provider")}: {data.provider}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-muted px-3 py-1">
                            {t("trackingCode")}: {data.trackingCode || t("trackingPending")}
                        </span>
                    </div>
                </header>

                <Card className="rounded-2xl bg-card/80 backdrop-blur">
                    <CardHeader>
                        <CardTitle className="font-raleway text-lg">{t("trackingTimeline")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {data.timeline.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-black/15 px-4 py-8 text-center dark:border-white/15">
                                <Package className="size-7 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">{t("noTrackingEvents")}</p>
                            </div>
                        ) : (
                            <ol>
                                {data.timeline.map((event, index) => (
                                    <li key={`${event.eventTime}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                                        {index < data.timeline.length - 1 ? (
                                            <span className="absolute left-1.25 top-4 h-full w-px bg-border" />
                                        ) : null}
                                        <span className="relative z-10 mt-1.5 size-2.75 shrink-0 rounded-full border-2 border-orange-500 bg-background" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium capitalize">
                                                {event.description || event.status}
                                            </p>
                                            {event.description && event.status ? (
                                                <p className="text-xs capitalize text-orange-600 dark:text-orange-400">
                                                    {event.status}
                                                </p>
                                            ) : null}
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {formatDateTime(event.eventTime)}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </CardContent>
                </Card>

                <Card className="rounded-2xl bg-card/80 backdrop-blur">
                    <CardHeader>
                        <CardTitle className="font-raleway text-lg">{t("orderItems")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="divide-y divide-black/5 dark:divide-white/10">
                            {data.items.map((item, index) => (
                                <li
                                    key={`${item.productName}-${index}`}
                                    className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">{item.productName}</p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {normalizeVariantName(item.variantName, t("variantFallback"))}
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-muted-foreground">
                                        × {item.quantity}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </main>
    )
}
