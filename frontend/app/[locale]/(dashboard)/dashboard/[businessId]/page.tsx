"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { ArrowLeft, Pencil, Trash2 } from "lucide-react"

import { Link, useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessSheet } from "@/components/dashboard/businesses/BusinessSheet"
import { MembersTable } from "@/components/dashboard/businesses/MembersTable"
import {
    useCurrentBusiness,
    useDeleteCurrentBusiness,
} from "@/hooks/useBusinessMutations"

export default function BusinessWorkspacePage() {
    const t = useTranslations("Businesses")
    const router = useRouter()
    const params = useParams<{ businessId: string }>()
    const businessId = params?.businessId
    const { data: business, isLoading, isError } = useCurrentBusiness(businessId)
    const remove = useDeleteCurrentBusiness()
    const [editOpen, setEditOpen] = useState(false)

    const handleDelete = async () => {
        if (!business) return
        if (!window.confirm(t("deleteConfirm", { name: business.name }))) return
        try {
            await remove.mutateAsync(business.id ?? businessId)
            router.replace("/businesses")
        } catch {
            // handled globally
        }
    }

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
        )
    }

    if (isError || !business) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
                <p className="text-lg font-semibold">{t("notFoundTitle")}</p>
                <p className="max-w-md text-sm text-muted-foreground">{t("notFoundDesc")}</p>
                <Button asChild variant="outline">
                    <Link href="/businesses">
                        <ArrowLeft className="size-4" />
                        {t("backToBusinesses")}
                    </Link>
                </Button>
            </div>
        )
    }

    const canManage = business.role === "OWNER"
    const isActive = business.status.toUpperCase() === "ACTIVE"

    return (
        <div className="space-y-8">
            <header className="space-y-4">
                <Button asChild variant="ghost" size="sm" className="-ml-2">
                    <Link href="/businesses">
                        <ArrowLeft className="size-4" />
                        {t("backToBusinesses")}
                    </Link>
                </Button>

                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-xl font-semibold text-primary">
                            {business.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="heading text-color">{business.name}</h1>
                            <p className="text-sm text-muted-foreground">/{business.slug}</p>
                        </div>
                    </div>
                    {canManage ? (
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={() => setEditOpen(true)}>
                                <Pencil className="size-4" />
                                {t("edit")}
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={remove.isPending}
                                onClick={() => void handleDelete()}
                            >
                                <Trash2 className="size-4" />
                                {remove.isPending ? t("deleting") : t("deleteBusiness")}
                            </Button>
                        </div>
                    ) : null}
                </div>
            </header>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {t("colStatus")}
                    </p>
                    <span
                        className={
                            isActive
                                ? "mt-1 inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-sm font-medium capitalize text-emerald-600 dark:text-emerald-400"
                                : "mt-1 inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-sm font-medium capitalize text-amber-600 dark:text-amber-400"
                        }
                    >
                        {business.status.toLowerCase()}
                    </span>
                </div>
                <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {t("colRole")}
                    </p>
                    <p className="mt-1 font-medium capitalize">
                        {t(business.role.toLowerCase() as "owner" | "manager" | "staff")}
                    </p>
                </div>
                <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {t("colCurrency")}
                    </p>
                    <p className="mt-1 font-medium">{business.currency}</p>
                </div>
                <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {t("slug")}
                    </p>
                    <p className="mt-1 truncate font-medium">{business.slug}</p>
                </div>
            </section>

            <MembersTable canManage={canManage} businessId={businessId} />

            <BusinessSheet
                mode="edit"
                business={business}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </div>
    )
}
