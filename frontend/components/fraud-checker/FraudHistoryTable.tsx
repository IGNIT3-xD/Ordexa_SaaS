"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Eye } from "lucide-react"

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
import { formatDateTime } from "@/components/dashboard/orders/orders-shared"
import {
    FraudBreakdown,
    FraudScoreRing,
    FraudStatusBadge,
    FraudSummaryStats,
} from "@/components/fraud-checker/fraud-shared"
import type { FraudCheckRecord, FraudStatus } from "@/hooks/useFraud"
import { cn } from "@/lib/utils"

const scoreTone: Record<FraudStatus, string> = {
    SAFE: "text-emerald-600 dark:text-emerald-400",
    RISKY: "text-red-600 dark:text-red-400",
    FAILED: "text-amber-600 dark:text-amber-400",
}

export function FraudHistoryTable({ records }: { records: FraudCheckRecord[] }) {
    const t = useTranslations("Fraud")
    const [selected, setSelected] = useState<FraudCheckRecord | null>(null)

    return (
        <>
            <div className="rounded-2xl border border-black/10 dark:border-white/10">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("colPhone")}</TableHead>
                            <TableHead>{t("score")}</TableHead>
                            <TableHead>{t("status")}</TableHead>
                            <TableHead className="hidden md:table-cell">{t("totalParcels")}</TableHead>
                            <TableHead className="hidden lg:table-cell">{t("successRate")}</TableHead>
                            <TableHead className="hidden lg:table-cell">{t("cancelRate")}</TableHead>
                            <TableHead className="hidden xl:table-cell">{t("colCheckedAt")}</TableHead>
                            <TableHead className="text-right">{t("colActions")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {records.map((record) => (
                            <TableRow key={record.id}>
                                <TableCell className="font-mono text-sm tracking-wide">
                                    {record.phone}
                                </TableCell>
                                <TableCell>
                                    <span
                                        className={cn(
                                            "font-raleway text-base font-semibold tabular-nums",
                                            scoreTone[record.status]
                                        )}
                                    >
                                        {record.score}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <FraudStatusBadge status={record.status} />
                                </TableCell>
                                <TableCell className="hidden tabular-nums md:table-cell">
                                    {record.data.totalParcels}
                                </TableCell>
                                <TableCell className="hidden tabular-nums lg:table-cell">
                                    {Math.round(Number(record.data.successRate))}%
                                </TableCell>
                                <TableCell className="hidden tabular-nums lg:table-cell">
                                    {Math.round(Number(record.data.cancelRate))}%
                                </TableCell>
                                <TableCell className="hidden text-sm text-muted-foreground xl:table-cell">
                                    {formatDateTime(record.createdAt)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setSelected(record)}
                                    >
                                        <Eye className="size-4" />
                                        {t("viewDetails")}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{t("detailsTitle")}</DialogTitle>
                        <DialogDescription>
                            {selected
                                ? t("detailsDesc", {
                                      phone: selected.phone,
                                      date: formatDateTime(selected.createdAt),
                                  })
                                : undefined}
                        </DialogDescription>
                    </DialogHeader>

                    {selected ? (
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <FraudStatusBadge status={selected.status} />
                                <span className="text-xs text-muted-foreground">
                                    {formatDateTime(selected.createdAt)}
                                </span>
                            </div>

                            <div className="flex flex-col items-center gap-4 sm:flex-row">
                                <FraudScoreRing score={selected.score} status={selected.status} />
                                <p className="text-sm text-muted-foreground">
                                    {selected.data.totalParcels === 0
                                        ? t("noParcelHistory")
                                        : selected.status === "RISKY"
                                          ? t("riskyMessage")
                                          : t("safeMessage")}
                                </p>
                            </div>

                            <FraudSummaryStats data={selected.data} />
                            <FraudBreakdown raw={selected.data.rawSummary} />
                        </div>
                    ) : null}
                </DialogContent>
            </Dialog>
        </>
    )
}
