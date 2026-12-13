"use client"

import { useMemo, useState } from "react"
import { Link } from "@/i18n/navigation"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import {
    AlertTriangle,
    Archive,
    Boxes,
    Layers,
    Package,
    Plus,
    Search,
} from "lucide-react"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { StatCard } from "@/components/dashboard/analytics/StatCards"
import { ProductDetailDialog } from "@/components/dashboard/products/ProductDetailDialog"
import { ProductDialog } from "@/components/dashboard/products/ProductDialog"
import { ProductsTable } from "@/components/dashboard/products/ProductsTable"
import { useCurrentBusiness } from "@/hooks/useBusinessMutations"
import {
    useDeleteProduct,
    useProducts,
    type ProductDetail,
    type ProductListItem,
} from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"

const LOW_STOCK_THRESHOLD = 5

type StatusFilter = "ALL" | "ACTIVE" | "ARCHIVED"
type EditableProduct = ProductListItem | ProductDetail

export default function ProductsClient() {
    const t = useTranslations("Products")
    const params = useParams()
    const businessId = params.businessId as string

    const { data: business } = useCurrentBusiness(businessId)
    const { data, isLoading, isError } = useProducts(businessId)
    const remove = useDeleteProduct(businessId)

    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL")
    const [createOpen, setCreateOpen] = useState(false)
    const [editTarget, setEditTarget] = useState<EditableProduct | null>(null)
    const [detailId, setDetailId] = useState<string | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<EditableProduct | null>(null)

    const role = business?.role
    const canManage = role === "OWNER" || role === "MANAGER"
    const products = data ?? []

    const stats = useMemo(() => {
        let variants = 0
        let stock = 0
        let lowStock = 0

        for (const product of products) {
            variants += product.variants.length
            for (const variant of product.variants) {
                stock += variant.stock
                if (variant.stock <= LOW_STOCK_THRESHOLD) lowStock += 1
            }
        }

        return { products: products.length, variants, stock, lowStock }
    }, [products])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()
        return products.filter((product) => {
            if (statusFilter !== "ALL" && product.status !== statusFilter) return false
            if (!query) return true
            return (
                product.name.toLowerCase().includes(query) ||
                (product.description ?? "").toLowerCase().includes(query)
            )
        })
    }, [products, search, statusFilter])

    const handleDelete = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!deleteTarget) return

        try {
            await remove.mutateAsync(deleteTarget.id)
            if (detailId === deleteTarget.id) setDetailId(null)
            setDeleteTarget(null)
        } catch (err) {
            toast.error(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    const openEdit = (product: EditableProduct) => {
        setDetailId(null)
        setEditTarget(product)
    }

    const openDelete = (product: EditableProduct) => {
        setDetailId(null)
        setDeleteTarget(product)
    }

    return (
        <div className="space-y-8 pt-1 pb-8">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="heading text-color">{t("title")}</h1>
                    <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                        {t("subtitle")}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button asChild variant="outline">
                        <Link href={`/dashboard/${businessId}/archive`}>
                            <Archive className="size-4" />
                            {t("viewArchive")}
                        </Link>
                    </Button>
                    {canManage ? (
                        <Button className="bg-orange-500" onClick={() => setCreateOpen(true)}>
                            <Plus className="size-4" />
                            {t("addProduct")}
                        </Button>
                    ) : null}
                </div>
            </header>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    title={t("statProducts")}
                    value={stats.products}
                    icon={<Package className="size-5" />}
                    accent="orange"
                />
                <StatCard
                    title={t("statVariants")}
                    value={stats.variants}
                    icon={<Layers className="size-5" />}
                    accent="blue"
                />
                <StatCard
                    title={t("statStock")}
                    value={stats.stock}
                    icon={<Boxes className="size-5" />}
                    accent="green"
                />
                <StatCard
                    title={t("statLowStock")}
                    value={stats.lowStock}
                    icon={<AlertTriangle className="size-5" />}
                    accent={stats.lowStock > 0 ? "red" : "green"}
                />
            </div>

            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative w-full max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t("searchPlaceholder")}
                            className="rounded-full border border-black/15 pl-9 dark:border-white/15"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                        className="h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"
                    >
                        <option value="ALL">{t("filterAll")}</option>
                        <option value="ACTIVE">{t("filterActive")}</option>
                        <option value="ARCHIVED">{t("filterArchived")}</option>
                    </select>
                </div>

                {isLoading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <Skeleton key={index} className="h-16 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : isError ? (
                    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                        {t("loadError")}
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
                        <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                            <Package className="size-7" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-lg font-semibold">{t("emptyTitle")}</p>
                            <p className="max-w-md text-sm text-muted-foreground">
                                {t("emptyDesc")}
                            </p>
                        </div>
                        {canManage ? (
                            <Button className="bg-orange-500" onClick={() => setCreateOpen(true)}>
                                <Plus className="size-4" />
                                {t("emptyAction")}
                            </Button>
                        ) : null}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-black/15 px-6 py-12 text-center dark:border-white/15">
                        <p className="font-medium">{t("noResultsTitle")}</p>
                        <p className="text-sm text-muted-foreground">{t("noResultsDesc")}</p>
                    </div>
                ) : (
                    <ProductsTable
                        products={filtered}
                        canManage={canManage}
                        onView={(product) => setDetailId(product.id)}
                        onEdit={openEdit}
                        onDelete={openDelete}
                    />
                )}
            </section>

            <ProductDialog
                mode="create"
                businessId={businessId}
                open={createOpen}
                onOpenChange={setCreateOpen}
            />

            <ProductDialog
                mode="edit"
                businessId={businessId}
                product={editTarget}
                open={!!editTarget}
                onOpenChange={(open) => {
                    if (!open) setEditTarget(null)
                }}
            />

            <ProductDetailDialog
                open={!!detailId}
                onOpenChange={(open) => {
                    if (!open) setDetailId(null)
                }}
                businessId={businessId}
                productId={detailId}
                canManage={canManage}
                onEditProduct={openEdit}
                onDeleteProduct={openDelete}
            />

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("deleteProductTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {deleteTarget
                                ? t("deleteProductDesc", { name: deleteTarget.name })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={remove.isPending}
                            onClick={handleDelete}
                        >
                            {remove.isPending ? t("deleting") : t("delete")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
