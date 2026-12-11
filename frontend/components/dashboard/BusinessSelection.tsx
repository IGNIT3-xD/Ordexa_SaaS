"use client"

import { ArrowUpRight, Building2 } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import type { Business } from "@/hooks/useBusinessMutations"

export function BusinessSelection({ businesses }: { businesses: Business[] }) {
    const t = useTranslations("BusinessSelection")
    const tBusiness = useTranslations("Businesses")

    return (
        <div className="space-y-6">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                    {t("subtitle")}
                </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {businesses.map((business) => {
                    const isActive = business.status.toUpperCase() === "ACTIVE"

                    return (
                        <div
                            key={business.id}
                            className="flex flex-col gap-4 rounded-2xl border border-black/10 p-5 transition-colors hover:border-primary/40 dark:border-white/10"
                        >
                            <div className="flex items-start gap-3">
                                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-base font-semibold text-primary">
                                    {business.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">{business.name}</p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        /{business.slug}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span
                                    className={
                                        isActive
                                            ? "inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-medium capitalize text-emerald-600 dark:text-emerald-400"
                                            : "inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 font-medium capitalize text-amber-600 dark:text-amber-400"
                                    }
                                >
                                    {business.status.toLowerCase()}
                                </span>
                                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 font-medium capitalize">
                                    {tBusiness(
                                        business.role.toLowerCase() as
                                            | "owner"
                                            | "manager"
                                            | "staff"
                                    )}
                                </span>
                                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 font-medium">
                                    {business.currency}
                                </span>
                            </div>

                            <Button asChild className="mt-auto w-full">
                                <Link href={`/dashboard/${business.id}`}>
                                    {t("open")}
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </Button>
                        </div>
                    )
                })}
            </div>

            <Button asChild variant="ghost" className="px-0">
                <Link href="/businesses">
                    <Building2 className="size-4" />
                    {t("manage")}
                </Link>
            </Button>
        </div>
    )
}
