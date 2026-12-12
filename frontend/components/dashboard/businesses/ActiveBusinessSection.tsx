"use client"

import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { ArrowUpRight, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { type Business } from "@/hooks/useBusinessMutations"
import { cn } from "@/lib/utils"

const roleLabels: Record<string, string> = {
    OWNER: "Owner",
    MANAGER: "Manager",
    STAFF: "Staff",
}

export function ActiveBusinessSection({
    business,
    onEdit,
    onDelete,
}: {
    business: Business
    onEdit: (business: Business) => void
    onDelete: (business: Business) => void
}) {
    const t = useTranslations("Businesses")
    const isActive = business.status.toUpperCase() === "ACTIVE"

    const details = [
        { label: t("colStatus"), value: business.status.toLowerCase() },
        {
            label: t("colRole"),
            value: roleLabels[business.role] ?? business.role.toLowerCase(),
        },
        { label: t("colCurrency"), value: business.currency },
        { label: t("colTimezone"), value: business.timezone },
    ]

    return (
        <section className="space-y-6">
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-linear-to-br from-orange-500/10 via-transparent to-transparent p-6 dark:border-white/10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-xl font-semibold text-primary">
                            {business.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="truncate text-xl font-semibold">{business.name}</h2>
                                <span className="inline-flex items-center rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-medium text-orange-600 dark:text-orange-400">
                                    {t("activeLabel")}
                                </span>
                            </div>
                            <p className="truncate text-sm text-muted-foreground">
                                /{business.slug}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button className="bg-orange-500" asChild>
                            <Link href={`/dashboard/${business.id}`}>
                                {t("open")}
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </Button>
                        {business.role !== "STAFF" ? (
                            <Button variant="outline" onClick={() => onEdit(business)}>
                                <Pencil className="size-4" />
                                {t("edit")}
                            </Button>
                        ) : null}
                        {business.role === "OWNER" ? (
                            <Button
                                variant="outline"
                                onClick={() => onDelete(business)}
                                className="text-destructive hover:text-destructive"
                            >
                                <Trash2 className="size-4" />
                                {t("delete")}
                            </Button>
                        ) : null}
                    </div>
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {details.map((detail) => (
                        <div key={detail.label} className="space-y-1">
                            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                {detail.label}
                            </dt>
                            <dd
                                className={cn(
                                    "text-sm font-medium capitalize",
                                    detail.label === t("colStatus") &&
                                        (isActive
                                            ? "text-emerald-600 dark:text-emerald-400"
                                            : "text-amber-600 dark:text-amber-400")
                                )}
                            >
                                {detail.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}
