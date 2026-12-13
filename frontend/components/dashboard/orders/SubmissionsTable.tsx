"use client"

import { useTranslations } from "next-intl"
import {
    ArrowRightLeft,
    Ban,
    Eye,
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
import {
    formatDate,
    SubmissionStatusBadge,
} from "@/components/dashboard/orders/orders-shared"
import type { OrderSubmission } from "@/hooks/useOrderSubmissions"

export function SubmissionsTable({
    submissions,
    canManage,
    onView,
    onConvert,
    onReject,
    onSetPending,
}: {
    submissions: OrderSubmission[]
    canManage: boolean
    onView: (submission: OrderSubmission) => void
    onConvert: (submission: OrderSubmission) => void
    onReject: (submission: OrderSubmission) => void
    onSetPending: (submission: OrderSubmission) => void
}) {
    const t = useTranslations("Orders")

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("customer")}</TableHead>
                        <TableHead className="hidden md:table-cell">{t("items")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead className="hidden lg:table-cell">{t("received")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {submissions.map((submission) => {
                        const totalQuantity = submission.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                        )

                        return (
                            <TableRow key={submission.id}>
                                <TableCell>
                                    <button
                                        type="button"
                                        onClick={() => onView(submission)}
                                        className="min-w-0 text-left"
                                    >
                                        <p className="max-w-56 truncate font-medium">
                                            {submission.customerName}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {submission.customerPhone}
                                        </p>
                                        {submission.status === "REJECTED" &&
                                        submission.rejectionReason ? (
                                            <p className="mt-1 max-w-56 truncate text-xs text-destructive">
                                                {submission.rejectionReason}
                                            </p>
                                        ) : null}
                                    </button>
                                </TableCell>
                                <TableCell className="hidden text-sm md:table-cell">
                                    <p>{t("itemsCount", { count: submission.items.length })}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {t("quantityTotal", { count: totalQuantity })}
                                    </p>
                                </TableCell>
                                <TableCell>
                                    <SubmissionStatusBadge status={submission.status} />
                                </TableCell>
                                <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                                    {formatDate(submission.createdAt)}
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
                                            <DropdownMenuItem onSelect={() => onView(submission)}>
                                                <Eye className="size-4" />
                                                {t("viewDetails")}
                                            </DropdownMenuItem>
                                            {canManage && submission.status === "PENDING" ? (
                                                <>
                                                    <DropdownMenuItem
                                                        onSelect={() => onConvert(submission)}
                                                    >
                                                        <ArrowRightLeft className="size-4" />
                                                        {t("convert")}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onSelect={() => onReject(submission)}
                                                    >
                                                        <Ban className="size-4" />
                                                        {t("reject")}
                                                    </DropdownMenuItem>
                                                </>
                                            ) : null}
                                            {canManage && submission.status === "REJECTED" ? (
                                                <DropdownMenuItem
                                                    onSelect={() => onSetPending(submission)}
                                                >
                                                    <RotateCcw className="size-4" />
                                                    {t("setPending")}
                                                </DropdownMenuItem>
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
