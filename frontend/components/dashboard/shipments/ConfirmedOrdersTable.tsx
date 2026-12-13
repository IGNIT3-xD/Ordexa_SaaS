"use client"

import { useTranslations } from "next-intl"
import { Eye, Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    formatDate,
    formatPrice,
} from "@/components/dashboard/orders/orders-shared"
import { ShipmentStatusBadge } from "@/components/dashboard/shipments/shipments-shared"
import type { Order } from "@/hooks/useOrderSubmissions"
import type { Shipment } from "@/hooks/useShipments"

export function ConfirmedOrdersTable({
    orders,
    shipmentByOrderId,
    canManage,
    canBook,
    bookingOrderId,
    onBook,
    onViewShipment,
}: {
    orders: Order[]
    shipmentByOrderId: Map<string, Shipment>
    canManage: boolean
    canBook: boolean
    bookingOrderId: string | null
    onBook: (order: Order) => void
    onViewShipment: (shipment: Shipment) => void
}) {
    const t = useTranslations("Shipments")

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("order")}</TableHead>
                        <TableHead>{t("customer")}</TableHead>
                        <TableHead className="hidden md:table-cell">{t("items")}</TableHead>
                        <TableHead className="hidden lg:table-cell">{t("total")}</TableHead>
                        <TableHead>{t("shipment")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.map((order) => {
                        const shipment = shipmentByOrderId.get(order.id)
                        const totalQuantity = order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                        )

                        return (
                            <TableRow key={order.id}>
                                <TableCell>
                                    <p className="max-w-44 truncate font-medium">{order.orderNumber}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDate(order.createdAt)}
                                    </p>
                                </TableCell>
                                <TableCell>
                                    <p className="max-w-48 truncate font-medium">{order.customerName}</p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {order.customerPhone}
                                    </p>
                                </TableCell>
                                <TableCell className="hidden text-sm md:table-cell">
                                    <p>{t("itemsCount", { count: order.items.length })}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {t("quantityTotal", { count: totalQuantity })}
                                    </p>
                                </TableCell>
                                <TableCell className="hidden text-sm font-medium lg:table-cell">
                                    {formatPrice(order.totalAmount)}
                                </TableCell>
                                <TableCell>
                                    {shipment ? (
                                        <ShipmentStatusBadge status={shipment.status} />
                                    ) : (
                                        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                            {t("notBooked")}
                                        </span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    {shipment ? (
                                        <Button variant="outline" size="sm" onClick={() => onViewShipment(shipment)}>
                                            <Eye className="size-4" />
                                            {t("viewShipment")}
                                        </Button>
                                    ) : canManage ? (
                                        <Button
                                            size="sm"
                                            className="bg-orange-500"
                                            disabled={!canBook || bookingOrderId === order.id}
                                            onClick={() => onBook(order)}
                                        >
                                            <Truck className="size-4" />
                                            {bookingOrderId === order.id ? t("booking") : t("bookShipment")}
                                        </Button>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">{t("notBooked")}</span>
                                    )}
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
