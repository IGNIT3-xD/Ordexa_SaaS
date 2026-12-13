"use client"

import { useTranslations } from "next-intl"
import { Ban, CheckCircle2, Eye, MoreHorizontal } from "lucide-react"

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
import {
    formatDate,
    formatPrice,
    OrderStatusBadge,
} from "@/components/dashboard/orders/orders-shared"
import type { Order } from "@/hooks/useOrderSubmissions"

export function OrdersTable({
    orders,
    canManage,
    onView,
    onConfirm,
    onCancel,
}: {
    orders: Order[]
    canManage: boolean
    onView: (order: Order) => void
    onConfirm: (order: Order) => void
    onCancel: (order: Order) => void
}) {
    const t = useTranslations("Orders")

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("order")}</TableHead>
                        <TableHead>{t("customer")}</TableHead>
                        <TableHead className="hidden md:table-cell">{t("items")}</TableHead>
                        <TableHead className="hidden lg:table-cell">{t("total")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.map((order) => {
                        const totalQuantity = order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                        )
                        const canConfirm =
                            order.status === "PENDING_CONFIRMATION" ||
                            order.status === "CANCELLED"
                        const canCancel =
                            order.status === "PENDING_CONFIRMATION" || order.status === "CONFIRM"

                        return (
                            <TableRow key={order.id}>
                                <TableCell>
                                    <button
                                        type="button"
                                        onClick={() => onView(order)}
                                        className="min-w-0 text-left"
                                    >
                                        <p className="max-w-44 truncate font-medium">
                                            {order.orderNumber}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </button>
                                </TableCell>
                                <TableCell>
                                    <p className="max-w-48 truncate font-medium">
                                        {order.customerName}
                                    </p>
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
                                    <OrderStatusBadge status={order.status} />
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={t("colActions")}
                                            >
                                                <MoreHorizontal className="size-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onSelect={() => onView(order)}>
                                                <Eye className="size-4" />
                                                {t("viewDetails")}
                                            </DropdownMenuItem>
                                            {canManage && (canConfirm || canCancel) ? (
                                                <>
                                                    <DropdownMenuSeparator />
                                                    {canConfirm ? (
                                                        <DropdownMenuItem
                                                            onSelect={() => onConfirm(order)}
                                                        >
                                                            <CheckCircle2 className="size-4" />
                                                            {t("confirmOrder")}
                                                        </DropdownMenuItem>
                                                    ) : null}
                                                    {canCancel ? (
                                                        <DropdownMenuItem
                                                            variant="destructive"
                                                            onSelect={() => onCancel(order)}
                                                        >
                                                            <Ban className="size-4" />
                                                            {t("cancelOrder")}
                                                        </DropdownMenuItem>
                                                    ) : null}
                                                </>
                                            ) : null}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
