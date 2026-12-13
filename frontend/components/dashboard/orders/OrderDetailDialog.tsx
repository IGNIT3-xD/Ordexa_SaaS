"use client"

import { useTranslations } from "next-intl"
import { Ban, CheckCircle2, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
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
import type { Order } from "@/hooks/useOrderSubmissions"

export function OrderDetailDialog({
    order,
    open,
    onOpenChange,
    canManage,
    onConfirm,
    onCancel,
}: {
    order: Order | null
    open: boolean
    onOpenChange: (open: boolean) => void
    canManage: boolean
    onConfirm: (order: Order) => void
    onCancel: (order: Order) => void
}) {
    const t = useTranslations("Orders")

    if (!order) return null

    const canConfirm =
        order.status === "PENDING_CONFIRMATION" || order.status === "CANCELLED"
    const canCancel = order.status === "PENDING_CONFIRMATION" || order.status === "CONFIRM"

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
                        <div className="space-y-1.5">
                            <DialogTitle className="flex flex-wrap items-center gap-2 text-lg">
                                <span>{order.orderNumber}</span>
                                <OrderStatusBadge status={order.status} />
                            </DialogTitle>
                            <DialogDescription>{t("orderDetailsDesc")}</DialogDescription>
                        </div>
                        {canManage && (canConfirm || canCancel) ? (
                            <div className="flex flex-wrap items-center gap-2">
                                {canConfirm ? (
                                    <Button
                                        size="sm"
                                        className="bg-orange-500"
                                        onClick={() => onConfirm(order)}
                                    >
                                        <CheckCircle2 className="size-4" />
                                        {t("confirmOrder")}
                                    </Button>
                                ) : null}
                                {canCancel ? (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => onCancel(order)}
                                    >
                                        <Ban className="size-4" />
                                        {t("cancelOrder")}
                                    </Button>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                </DialogHeader>

                <div className="space-y-6">
                    <section className="grid gap-4 rounded-xl border border-black/10 p-4 dark:border-white/10 sm:grid-cols-2">
                        <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                {t("customer")}
                            </p>
                            <p className="mt-1 font-medium">{order.customerName}</p>
                            <a
                                href={`tel:${order.customerPhone}`}
                                className="mt-0.5 block text-sm text-orange-600 hover:underline dark:text-orange-400"
                            >
                                {order.customerPhone}
                            </a>
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                {t("createdAt")}
                            </p>
                            <p className="mt-1 text-sm">{formatDateTime(order.createdAt)}</p>
                            {order.invoiceUrl ? (
                                <Button asChild variant="link" size="sm" className="h-auto px-0 pt-1">
                                    <a href={order.invoiceUrl} target="_blank" rel="noreferrer">
                                        {t("viewInvoice")}
                                        <ExternalLink className="size-3.5" />
                                    </a>
                                </Button>
                            ) : null}
                        </div>
                        <div className="sm:col-span-2">
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                {t("deliveryAddress")}
                            </p>
                            <p className="mt-1 text-sm leading-relaxed">{order.deliveryAddress}</p>
                        </div>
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
                                    {order.items.map((item) => (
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
                        <div className="flex items-center justify-between border-t border-black/10 pt-3 dark:border-white/10">
                            <span className="text-sm font-medium">{t("total")}</span>
                            <span className="font-raleway text-lg font-semibold">
                                {formatPrice(order.totalAmount)}
                            </span>
                        </div>
                    </section>
                </div>
            </DialogContent>
        </Dialog>
    )
}
