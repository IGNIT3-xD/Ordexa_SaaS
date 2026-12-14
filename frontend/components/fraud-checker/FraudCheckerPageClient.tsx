"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Search, ShieldAlert } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { FraudCheckPanel } from "@/components/fraud-checker/FraudCheckPanel"
import { FraudHistoryTable } from "@/components/fraud-checker/FraudHistoryTable"
import { PaginationControls } from "@/components/dashboard/shipments/shipments-shared"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { useFraudHistory } from "@/hooks/useFraud"

type StatusFilter = "ALL" | "SAFE" | "RISKY"

const selectClass =
    "h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"

export function FraudCheckerPageClient() {
    const t = useTranslations("Fraud")
    const params = useParams()
    const businessId = params.businessId as string

    const [searchInput, setSearchInput] = useState("")
    const search = useDebouncedValue(searchInput, 400)
    const [status, setStatus] = useState<StatusFilter>("ALL")
    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(10)

    useEffect(() => {
        setPage(1)
    }, [search, status, limit])

    const historyQuery = useFraudHistory(businessId, {
        page,
        limit,
        search: search || undefined,
        status: status === "ALL" ? undefined : status,
    })

    const records = historyQuery.data?.data ?? []
    const meta = historyQuery.data?.meta

    useEffect(() => {
        if (meta && meta.totalPages > 0 && page > meta.totalPages) {
            setPage(meta.totalPages)
        }
    }, [meta, page])

    const hasFilters = status !== "ALL" || search.trim().length > 0

    return (
        <div className="space-y-8 pb-10">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                    {t("subtitle")}
                </p>
            </header>

            <FraudCheckPanel businessId={businessId} />

            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                        <h2 className="font-raleway text-lg font-semibold">{t("recentTitle")}</h2>
                        <p className="text-sm text-muted-foreground">{t("recentDesc")}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                                placeholder={t("searchPlaceholder")}
                                aria-label={t("searchPlaceholder")}
                                className="h-8 w-64 rounded-full border border-black/15 pl-9 dark:border-white/15"
                            />
                        </div>
                        <select
                            value={status}
                            onChange={(event) => setStatus(event.target.value as StatusFilter)}
                            className={selectClass}
                            aria-label={t("filterStatus")}
                        >
                            <option value="ALL">{t("filterAll")}</option>
                            <option value="SAFE">{t("statusSafe")}</option>
                            <option value="RISKY">{t("statusRisky")}</option>
                        </select>
                    </div>
                </div>

                {historyQuery.isLoading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : historyQuery.isError ? (
                    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                        {t("loadError")}
                    </div>
                ) : records.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
                        <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                            <ShieldAlert className="size-7" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-medium">
                                {hasFilters ? t("noResultsTitle") : t("emptyTitle")}
                            </p>
                            <p className="max-w-md text-sm text-muted-foreground">
                                {hasFilters ? t("noResultsDesc") : t("emptyDesc")}
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        <FraudHistoryTable records={records} />
                        {meta ? (
                            <PaginationControls
                                meta={meta}
                                onPageChange={setPage}
                                onLimitChange={setLimit}
                                namespace="Fraud"
                            />
                        ) : null}
                    </>
                )}
            </section>
        </div>
    )
}
