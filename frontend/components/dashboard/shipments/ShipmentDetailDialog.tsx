"use client"

import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Copy, ExternalLink, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    formatDateTime,
    formatPrice,
    normalizeVariantName,
    OrderStatusBadge,
} from "@/components/dashboard/orders/orders-shared"
import {
    getPublicTrackingUrl,
    ShipmentStatusBadge,
} from "@/components/dashboard/shipments/shipments-shared"
import { useShipment, type Shipment } from "@/hooks/useShipments"

function DetailField({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-1 truncate text-sm font-medium">{value}</p>
        </div>
    )
}

export function ShipmentDetailDialog({
    open,
    onOpenChange,
    businessId,
    shipmentId,
    canManage,
    canRetry,
    onRetry,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    businessId?: string
    shipmentId: string | null
    canManage: boolean
    canRetry: boolean
    onRetry: (shipment: Shipment) => void
}) {
    const t = useTranslations("Shipments")
    const { data: shipment, isLoading, isError } = useShipment(shipmentId, businessId)

    const copyTrackingLink = async () => {
        if (!shipment) return
        try {
            await navigator.clipboard.writeText(getPublicTrackingUrl(shipment.trackingToken))
            toast.success(t("linkCopied"))
        } catch {
            toast.error(t("copyFailed"))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
                        <div className="space-y-1.5">
                            <DialogTitle className="flex flex-wrap items-center gap-2 text-lg">
                                <span>
                                    {shipment?.trackingCode ||
                                        shipment?.order.orderNumber ||
                                        t("shipmentDetails")}
                                </span>
                                {shipment ? <ShipmentStatusBadge status={shipment.status} /> : null}
                            </DialogTitle>
                            <DialogDescription>{t("shipmentDetailsDesc")}</DialogDescription>
                        </div>
                        {shipment ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        window.open(
                                            getPublicTrackingUrl(shipment.trackingToken),
                                            "_blank",
                                            "noopener,noreferrer"
                                        )
                                    }
                                >
                                    <ExternalLink className="size-4" />
                                    {t("trackOrder")}
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => void copyTrackingLink()}>
                                    <Copy className="size-4" />
                                    {t("copyTrackingLink")}
                                </Button>
                                {canManage && shipment.status === "FAILED" ? (
                                    <Button
                                        size="sm"
                                        className="bg-orange-500"
                                        disabled={!canRetry}
                                        onClick={() => onRetry(shipment)}
                                    >
                                        <RotateCcw className="size-4" />
                                        {t("retryShipment")}
                                    </Button>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                </DialogHeader>

                {isLoading || !shipmentId ? (
                    <div className="space-y-4">
                        <Skeleton className="h-28 w-full rounded-xl" />
                        <Skeleton className="h-44 w-full rounded-xl" />
                    </div>
                ) : isError || !shipment ? (
                    <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                        {t("loadDetailError")}
                    </p>
                ) : (
                    <div className="space-y-6">
                        <section className="grid gap-4 rounded-xl border border-black/10 p-4 dark:border-white/10 sm:grid-cols-2">
                            <DetailField label={t("order")} value={shipment.order.orderNumber} />
                            <DetailField label={t("provider")} value={shipment.provider} />
                            <DetailField
                                label={t("trackingCode")}
                                value={shipment.trackingCode || t("trackingPending")}
                            />
                            <DetailField
                                label={t("consignmentId")}
                                value={shipment.consignmentId || "—"}
                            />
                            <DetailField label={t("customer")} value={shipment.order.customerName} />
                            <DetailField label={t("phone")} value={shipment.order.customerPhone} />
                            <DetailField label={t("created")} value={formatDateTime(shipment.createdAt)} />
                            <DetailField label={t("updated")} value={formatDateTime(shipment.updatedAt)} />
                            <div className="sm:col-span-2">
                                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                    {t("deliveryAddress")}
                                </p>
                                <p className="mt-1 text-sm leading-relaxed">
                                    {shipment.order.deliveryAddress}
                                </p>
                            </div>
                        </section>

                        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 px-4 py-3 dark:border-white/10">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">{t("orderStatus")}</span>
                                <OrderStatusBadge status={shipment.order.status} />
                            </div>
                            <p className="text-sm">
                                <span className="text-muted-foreground">{t("total")}: </span>
                                <span className="font-semibold">{formatPrice(shipment.order.totalAmount)}</span>
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-sm font-semibold">{t("orderItems")}</h3>
                            <div className="rounded-xl border border-black/10 dark:border-white/10">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>{t("product")}</TableHead>
                                            <TableHead>{t("variant")}</TableHead>
                                            <TableHead className="hidden text-right sm:table-cell">
                                                {t("unitPrice")}
                                            </TableHead>
                                            <TableHead className="text-right">{t("quantity")}</TableHead>
                                            <TableHead className="text-right">{t("lineTotal")}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {shipment.order.items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">{item.productName}</TableCell>
                                                <TableCell>
                                                    {normalizeVariantName(item.variantName, t("variantFallback"))}
                                                </TableCell>
                                                <TableCell className="hidden text-right sm:table-cell">
                                                    {formatPrice(item.unitPrice)}
                                                </TableCell>
                                                <TableCell className="text-right">{item.quantity}</TableCell>
                                                <TableCell className="text-right font-medium">
                                                    {formatPrice(item.lineTotal)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-sm font-semibold">{t("trackingTimeline")}</h3>
                            {shipment.events.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-black/15 px-4 py-6 text-center text-sm text-muted-foreground dark:border-white/15">
                                    {t("noTrackingEvents")}
                                </p>
                            ) : (
                                <ol className="space-y-0">
                                    {shipment.events.map((event, index) => (
                                        <li key={event.id} className="relative flex gap-3 pb-5 last:pb-0">
                                            {index < shipment.events.length - 1 ? (
                                                <span className="absolute left-[5px] top-4 h-full w-px bg-border" />
                                            ) : null}
                                            <span className="relative z-10 mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-orange-500 bg-background" />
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
                        </section>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
