"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Archive, ArrowLeft, Layers, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { StatCard } from "@/components/dashboard/analytics/StatCards"
import { ArchivedProductsTable } from "@/components/dashboard/archive/ArchivedProductsTable"
import { DeletedVariantsTable } from "@/components/dashboard/archive/DeletedVariantsTable"
import { useCurrentBusiness } from "@/hooks/useBusinessMutations"
import {
    useArchivedCatalog,
    useRestoreProduct,
    useRestoreVariant,
    type ArchivedVariantEntry,
    type ProductListItem,
} from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ArchiveClient() {
    const t = useTranslations("Archive")
    const params = useParams()
    const businessId = params.businessId as string

    const { data: business } = useCurrentBusiness(businessId)
    const {
        archivedProducts,
        deletedVariants,
        details,
        isLoading,
        isError,
        hasDetailError,
        refetch,
        refetchDetails,
    } = useArchivedCatalog(businessId)
    const restoreProduct = useRestoreProduct(businessId)
    const restoreVariant = useRestoreVariant(businessId)

    const [pendingProduct, setPendingProduct] = useState<string | null>(null)
    const [pendingVariant, setPendingVariant] = useState<string | null>(null)

    const role = business?.role
    const canManage = role === "OWNER" || role === "MANAGER"

    const handleRestoreProduct = async (product: ProductListItem) => {
        setPendingProduct(product.id)
        try {
            await restoreProduct.mutateAsync(product.id)
        } catch (err) {
            toast.error(getApiErrorMessage(err, t("somethingWentWrong")))
        } finally {
            setPendingProduct(null)
        }
    }

    const handleRestoreVariant = async (entry: ArchivedVariantEntry) => {
        setPendingVariant(entry.variant.id)
        try {
            await restoreVariant.mutateAsync({
                variantId: entry.variant.id,
                productId: entry.product.id,
            })
        } catch (err) {
            toast.error(getApiErrorMessage(err, t("somethingWentWrong")))
        } finally {
            setPendingVariant(null)
        }
    }

    const isEmpty =
        !isLoading && !isError && archivedProducts.length === 0 && deletedVariants.length === 0

    return (
        <div className="space-y-8 pt-1 pb-8">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
                        <Link href={`/dashboard/${businessId}/products`}>
                            <ArrowLeft className="size-4" />
                            {t("backToProducts")}
                        </Link>
                    </Button>
                    <h1 className="heading text-color">{t("title")}</h1>
                    <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                        {t("subtitle")}
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-2 gap-4">
                <StatCard
                    title={t("statProducts")}
                    value={archivedProducts.length}
                    icon={<Archive className="size-5" />}
                    accent="orange"
                />
                <StatCard
                    title={t("statVariants")}
                    value={deletedVariants.length}
                    icon={<Layers className="size-5" />}
                    accent="red"
                />
            </div>

            {hasDetailError ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300">
                    <span>{t("detailLoadError")}</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            void refetchDetails()
                        }}
                    >
                        <RefreshCw className="size-4" />
                        {t("retry")}
                    </Button>
                </div>
            ) : null}

            {isLoading ? (
                <div className="space-y-6">
                    <Skeleton className="h-10 w-52" />
                    <Skeleton className="h-24 w-full rounded-2xl" />
                    <Skeleton className="h-32 w-full rounded-2xl" />
                </div>
            ) : isError ? (
                <div className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                    <p>{t("loadError")}</p>
                    <Button variant="outline" size="sm" onClick={() => void refetch()}>
                        <RefreshCw className="size-4" />
                        {t("retry")}
                    </Button>
                </div>
            ) : isEmpty ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
                    <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <Archive className="size-7" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-lg font-semibold">{t("emptyTitle")}</p>
                        <p className="max-w-md text-sm text-muted-foreground">{t("emptyDesc")}</p>
                    </div>
                    <Button asChild className="bg-orange-500">
                        <Link href={`/dashboard/${businessId}/products`}>
                            {t("backToProducts")}
                        </Link>
                    </Button>
                </div>
            ) : (
                <div className="space-y-8">
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold">{t("productsTitle")}</h2>
                            <p className="text-sm text-muted-foreground">{t("productsDesc")}</p>
                        </div>
                        {archivedProducts.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-black/15 px-6 py-10 text-center text-sm text-muted-foreground dark:border-white/15">
                                {t("noProducts")}
                            </div>
                        ) : (
                            <ArchivedProductsTable
                                products={archivedProducts}
                                details={details}
                                canManage={canManage}
                                pendingId={pendingProduct}
                                onRestore={handleRestoreProduct}
                            />
                        )}
                    </section>

                    <section className="space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold">{t("variantsTitle")}</h2>
                            <p className="text-sm text-muted-foreground">{t("variantsDesc")}</p>
                        </div>
                        {deletedVariants.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-black/15 px-6 py-10 text-center text-sm text-muted-foreground dark:border-white/15">
                                {t("noVariants")}
                            </div>
                        ) : (
                            <DeletedVariantsTable
                                entries={deletedVariants}
                                canManage={canManage}
                                pendingId={pendingVariant}
                                onRestore={handleRestoreVariant}
                            />
                        )}
                    </section>
                </div>
            )}
        </div>
    )
}
