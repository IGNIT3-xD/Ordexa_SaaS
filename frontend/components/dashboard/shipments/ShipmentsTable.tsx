"use client"

import { useTranslations } from "next-intl"
import { toast } from "sonner"
import {
    Copy,
    Eye,
    ExternalLink,
    MoreHorizontal,
    RotateCcw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/components/dashboard/orders/orders-shared"
import {
    getPublicTrackingUrl,
    ShipmentStatusBadge,
} from "@/components/dashboard/shipments/shipments-shared"
import type { Shipment } from "@/hooks/useShipments"

export function ShipmentsTable({
    shipments,
    canManage,
    canRetry,
    onView,
    onRetry,
}: {
    shipments: Shipment[]
    canManage: boolean
    canRetry: boolean
    onView: (shipment: Shipment) => void
    onRetry: (shipment: Shipment) => void
}) {
    const t = useTranslations("Shipments")

    const copyTrackingLink = async (shipment: Shipment) => {
        try {
            await navigator.clipboard.writeText(getPublicTrackingUrl(shipment.trackingToken))
            toast.success(t("linkCopied"))
        } catch {
            toast.error(t("copyFailed"))
        }
    }

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("shipment")}</TableHead>
                        <TableHead>{t("order")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead className="hidden lg:table-cell">{t("created")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {shipments.map((shipment) => (
                        <TableRow key={shipment.id}>
                            <TableCell>
                                <button
                                    type="button"
                                    onClick={() => onView(shipment)}
                                    className="min-w-0 text-left"
                                >
                                    <p className="max-w-48 truncate font-medium">
                                        {shipment.trackingCode || shipment.consignmentId || t("trackingPending")}
                                    </p>
                                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                                        {shipment.provider}
                                    </p>
                                </button>
                            </TableCell>
                            <TableCell>
                                <p className="max-w-44 truncate font-medium">
                                    {shipment.order.orderNumber}
                                </p>
                                <p className="max-w-48 truncate text-xs text-muted-foreground">
                                    {shipment.order.customerName} · {shipment.order.customerPhone}
                                </p>
                            </TableCell>
                            <TableCell>
                                <ShipmentStatusBadge status={shipment.status} />
                            </TableCell>
                            <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                                {formatDate(shipment.createdAt)}
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" aria-label={t("colActions")}>
                                            <MoreHorizontal className="size-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onSelect={() => onView(shipment)}>
                                            <Eye className="size-4" />
                                            {t("viewDetails")}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onSelect={() =>
                                                window.open(
                                                    getPublicTrackingUrl(shipment.trackingToken),
                                                    "_blank",
                                                    "noopener,noreferrer"
                                                )
                                            }
                                        >
                                            <ExternalLink className="size-4" />
                                            {t("trackOrder")}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => void copyTrackingLink(shipment)}>
                                            <Copy className="size-4" />
                                            {t("copyTrackingLink")}
                                        </DropdownMenuItem>
                                        {canManage && shipment.status === "FAILED" ? (
                                            <>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem disabled={!canRetry} onSelect={() => onRetry(shipment)}>
                                                    <RotateCcw className="size-4" />
                                                    {t("retryShipment")}
                                                </DropdownMenuItem>
                                            </>
                                        ) : null}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
