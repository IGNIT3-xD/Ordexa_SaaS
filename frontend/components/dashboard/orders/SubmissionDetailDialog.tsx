"use client"

import { useTranslations } from "next-intl"
import { ArrowRightLeft, Ban, RotateCcw } from "lucide-react"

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
    SubmissionStatusBadge,
} from "@/components/dashboard/orders/orders-shared"
import {
    useSubmission,
    type OrderSubmission,
} from "@/hooks/useOrderSubmissions"
import { cn } from "@/lib/utils"

export function SubmissionDetailDialog({
    open,
    onOpenChange,
    businessId,
    submissionId,
    canManage,
    onConvert,
    onReject,
    onSetPending,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    businessId?: string
    submissionId: string | null
    canManage: boolean
    onConvert: (submission: OrderSubmission) => void
    onReject: (submission: OrderSubmission) => void
    onSetPending: (submission: OrderSubmission) => void
}) {
    const t = useTranslations("Orders")
    const { data: submission, isLoading, isError } = useSubmission(submissionId, businessId)

    const estimatedTotal = submission?.hydratedItems.reduce(
        (sum, item) => sum + Number(item.currentPrice) * item.quantity,
        0
    )

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
                        <div className="space-y-1.5">
                            <DialogTitle className="flex flex-wrap items-center gap-2 text-lg">
                                <span>{submission?.customerName ?? t("submissionDetails")}</span>
                                {submission ? (
                                    <SubmissionStatusBadge status={submission.status} />
                                ) : null}
                            </DialogTitle>
                            <DialogDescription>{t("submissionDetailsDesc")}</DialogDescription>
                        </div>
                        {submission && canManage ? (
                            <div className="flex flex-wrap items-center gap-2">
                                {submission.status === "PENDING" ? (
                                    <>
                                        <Button
                                            size="sm"
                                            className="bg-orange-500"
                                            onClick={() => onConvert(submission)}
                                        >
                                            <ArrowRightLeft className="size-4" />
                                            {t("convert")}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => onReject(submission)}
                                        >
                                            <Ban className="size-4" />
                                            {t("reject")}
                                        </Button>
                                    </>
                                ) : submission.status === "REJECTED" ? (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onSetPending(submission)}
                                    >
                                        <RotateCcw className="size-4" />
                                        {t("setPending")}
                                    </Button>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                </DialogHeader>

                {isLoading || !submissionId ? (
                    <div className="space-y-4">
                        <Skeleton className="h-28 w-full rounded-xl" />
                        <Skeleton className="h-48 w-full rounded-xl" />
                    </div>
                ) : isError || !submission ? (
                    <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                        {t("loadDetailError")}
                    </p>
                ) : (
                    <div className="space-y-6">
                        <section className="grid gap-4 rounded-xl border border-black/10 p-4 dark:border-white/10 sm:grid-cols-2">
                            <div>
                                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                    {t("customer")}
                                </p>
                                <p className="mt-1 font-medium">{submission.customerName}</p>
                                <a
                                    href={`tel:${submission.customerPhone}`}
                                    className="mt-0.5 block text-sm text-orange-600 hover:underline dark:text-orange-400"
                                >
                                    {submission.customerPhone}
                                </a>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                    {t("received")}
                                </p>
                                <p className="mt-1 text-sm">
                                    {formatDateTime(submission.createdAt)}
                                </p>
                                {submission.customerPsid ? (
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {t("facebookPsid")}: {submission.customerPsid}
                                    </p>
                                ) : null}
                            </div>
                            <div className="sm:col-span-2">
                                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                    {t("deliveryAddress")}
                                </p>
                                <p className="mt-1 text-sm leading-relaxed">
                                    {submission.deliveryAddress}
                                </p>
                            </div>
                        </section>

                        {submission.status === "REJECTED" && submission.rejectionReason ? (
                            <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                                <span className="font-medium">{t("rejectionReason")}: </span>
                                {submission.rejectionReason}
                            </p>
                        ) : null}

                        {submission.order ? (
                            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-500/25 bg-blue-500/5 px-4 py-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                        {t("linkedOrder")}
                                    </p>
                                    <p className="mt-0.5 font-medium">{submission.order.orderNumber}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-semibold">
                                        {formatPrice(submission.order.totalAmount)}
                                    </span>
                                    <OrderStatusBadge status={submission.order.status} />
                                </div>
                            </section>
                        ) : null}

                        <section className="space-y-3">
                            <div>
                                <h3 className="text-sm font-semibold">{t("orderItems")}</h3>
                                <p className="text-xs text-muted-foreground">{t("itemsNote")}</p>
                            </div>
                            <div className="rounded-xl border border-black/10 dark:border-white/10">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>{t("product")}</TableHead>
                                            <TableHead>{t("variant")}</TableHead>
                                            <TableHead className="text-right">{t("quantity")}</TableHead>
                                            <TableHead className="hidden text-right sm:table-cell">
                                                {t("currentPrice")}
                                            </TableHead>
                                            <TableHead className="hidden text-right md:table-cell">
                                                {t("availability")}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {submission.hydratedItems.map((item) => (
                                            <TableRow key={item.variantId}>
                                                <TableCell className="font-medium">{item.productName}</TableCell>
                                                <TableCell>
                                                    {normalizeVariantName(item.variantName, t("variantFallback"))}
                                                </TableCell>
                                                <TableCell className="text-right">{item.quantity}</TableCell>
                                                <TableCell className="hidden text-right sm:table-cell">
                                                    {formatPrice(
                                                        Number(item.currentPrice) * item.quantity
                                                    )}
                                                </TableCell>
                                                <TableCell className="hidden text-right md:table-cell">
                                                    <span
                                                        className={cn(
                                                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                                                            item.isAvailable && item.currentStock > 0
                                                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                                : "bg-red-500/10 text-red-600 dark:text-red-400"
                                                        )}
                                                    >
                                                        {item.isAvailable && item.currentStock > 0
                                                            ? t("availableCount", {
                                                                  count: item.currentStock,
                                                              })
                                                            : t("notAvailable")}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">{t("estimatedTotal")}</span>
                                <span className="font-semibold">{formatPrice(estimatedTotal ?? 0)}</span>
                            </div>
                        </section>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
