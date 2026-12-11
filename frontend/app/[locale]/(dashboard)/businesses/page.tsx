"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Building2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessSheet } from "@/components/dashboard/businesses/BusinessSheet"
import { BusinessesTable } from "@/components/dashboard/businesses/BusinessesTable"
import { useMyBusinessList, type Business } from "@/hooks/useBusinessMutations"

export default function BusinessesPage() {
    const t = useTranslations("Businesses")
    const { data, isLoading, isError, error } = useMyBusinessList()
    const [editing, setEditing] = useState<Business | null>(null)
    const businesses = data ?? []

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="heading text-color">{t("title")}</h1>
                    <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                        {t("subtitle")}
                    </p>
                </div>
                <BusinessSheet
                    mode="create"
                    trigger={
                        <Button>
                            <Plus className="size-4" />
                            {t("create")}
                        </Button>
                    }
                />
            </header>

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                    ))}
                </div>
            ) : isError ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                    {(error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                        t("notFoundDesc")}
                </div>
            ) : businesses.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
                    <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <Building2 className="size-7" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-lg font-semibold">{t("emptyTitle")}</p>
                        <p className="max-w-md text-sm text-muted-foreground">{t("emptyDesc")}</p>
                    </div>
                    <BusinessSheet
                        mode="create"
                        trigger={
                            <Button>
                                <Plus className="size-4" />
                                {t("emptyAction")}
                            </Button>
                        }
                    />
                </div>
            ) : (
                <BusinessesTable businesses={businesses} onEdit={setEditing} />
            )}

            <BusinessSheet
                mode="edit"
                business={editing ?? undefined}
                open={!!editing}
                onOpenChange={(open) => {
                    if (!open) setEditing(null)
                }}
            />
        </div>
    )
}
