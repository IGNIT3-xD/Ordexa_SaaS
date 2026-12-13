"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import {
    ArrowDownUp,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { ProductImages } from "@/components/dashboard/products/ProductImages"
import { StockAdjustDialog } from "@/components/dashboard/products/StockAdjustDialog"
import { VariantDialog } from "@/components/dashboard/products/VariantDialog"
import {
    useDeleteVariant,
    useProduct,
    type ProductDetail,
    type ProductVariant,
} from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"
import { cn } from "@/lib/utils"

export const formatPrice = (value: string | number) =>
    `৳${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`

export const variantLabel = (
    variant: Pick<ProductVariant, "size" | "color" | "sku">,
    fallback: string
) => [variant.size, variant.color].filter(Boolean).join(" / ") || variant.sku || fallback

function StockBadge({ stock }: { stock: number }) {
    const tone =
        stock === 0
            ? "bg-red-500/10 text-red-600 dark:text-red-400"
            : stock <= 5
              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"

    return (
        <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tone)}>
            {stock}
        </span>
    )
}

function VariantRow({
    variant,
    canManage,
    labelFallback,
    onAdjust,
    onEdit,
    onDelete,
}: {
    variant: ProductVariant
    canManage: boolean
    labelFallback: string
    onAdjust: (variant: ProductVariant) => void
    onEdit: (variant: ProductVariant) => void
    onDelete: (variant: ProductVariant) => void
}) {
    const t = useTranslations("Products")
    const label = variantLabel(variant, labelFallback)

    return (
        <TableRow>
            <TableCell>
                <p className="font-medium">{label}</p>
                {variant.sku && variant.sku !== label ? (
                    <p className="text-xs text-muted-foreground">{variant.sku}</p>
                ) : null}
            </TableCell>
            <TableCell className="text-sm">{formatPrice(variant.price)}</TableCell>
            <TableCell>
                <StockBadge stock={variant.stock} />
            </TableCell>
            <TableCell className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={t("colActions")}>
                            <MoreHorizontal className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => onAdjust(variant)}>
                            <ArrowDownUp className="size-4" />
                            {t("adjustStock")}
                        </DropdownMenuItem>
                        {canManage ? (
                            <>
                                <DropdownMenuItem onSelect={() => onEdit(variant)}>
                                    <Pencil className="size-4" />
                                    {t("editVariant")}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    variant="destructive"
                                    onSelect={() => onDelete(variant)}
                                >
                                    <Trash2 className="size-4" />
                                    {t("deleteVariant")}
                                </DropdownMenuItem>
                            </>
                        ) : null}
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow>
    )
}

export function ProductDetailDialog({
    open,
    onOpenChange,
    businessId,
    productId,
    canManage,
    onEditProduct,
    onDeleteProduct,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    businessId?: string
    productId: string | null
    canManage: boolean
    onEditProduct: (product: ProductDetail) => void
    onDeleteProduct: (product: ProductDetail) => void
}) {
    const t = useTranslations("Products")
    const { data: product, isLoading, isError } = useProduct(productId, businessId)
    const removeVariant = useDeleteVariant(businessId)

    const [variantOpen, setVariantOpen] = useState(false)
    const [variantTarget, setVariantTarget] = useState<ProductVariant | null>(null)
    const [stockTarget, setStockTarget] = useState<ProductVariant | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<ProductVariant | null>(null)

    const openAddVariant = () => {
        setVariantTarget(null)
        setVariantOpen(true)
    }

    const openEditVariant = (variant: ProductVariant) => {
        setVariantTarget(variant)
        setVariantOpen(true)
    }

    const handleDeleteVariant = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!deleteTarget || !productId) return
        try {
            await removeVariant.mutateAsync({ variantId: deleteTarget.id, productId })
            setDeleteTarget(null)
        } catch (err) {
            toast.error(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    const totalStock = product?.variants.reduce((sum, variant) => sum + variant.stock, 0) ?? 0
    const activeVariants = product?.variants.length ?? 0

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
                            <div className="space-y-1">
                                <DialogTitle className="text-lg">
                                    {product?.name ?? t("detailsTitle")}
                                </DialogTitle>
                                <DialogDescription>{t("detailsDesc")}</DialogDescription>
                            </div>
                            {product && canManage ? (
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEditProduct(product)}
                                    >
                                        <Pencil className="size-4" />
                                        {t("edit")}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => onDeleteProduct(product)}
                                    >
                                        <Trash2 className="size-4" />
                                        {t("delete")}
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                    </DialogHeader>

                    {isLoading || !productId ? (
                        <div className="space-y-4">
                            <Skeleton className="h-40 w-full rounded-xl" />
                            <Skeleton className="h-24 w-full rounded-xl" />
                        </div>
                    ) : isError || !product ? (
                        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                            {t("loadError")}
                        </p>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={
                                        product.status === "ACTIVE"
                                            ? "inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                                            : "inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400"
                                    }
                                >
                                    {product.status === "ACTIVE"
                                        ? t("statusActive")
                                        : t("statusArchived")}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {t("variantsCount", { count: activeVariants })}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {t("totalStock", { count: totalStock })}
                                </span>
                            </div>

                            {product.description ? (
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {product.description}
                                </p>
                            ) : null}

                            <ProductImages
                                productId={product.id}
                                businessId={businessId}
                                images={[...product.images].sort(
                                    (a, b) => Number(b.isPrimary) - Number(a.isPrimary)
                                )}
                                canManage={canManage}
                            />

                            <section className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h3 className="text-sm font-semibold">
                                            {t("variantsTitle")}
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            {t("variantsDesc")}
                                        </p>
                                    </div>
                                    {canManage ? (
                                        <Button
                                            size="sm"
                                            className="bg-orange-500"
                                            onClick={openAddVariant}
                                        >
                                            <Plus className="size-4" />
                                            {t("addVariant")}
                                        </Button>
                                    ) : null}
                                </div>

                                {product.variants.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-black/15 px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/15">
                                        {t("noVariants")}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-black/10 dark:border-white/10">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>{t("variant")}</TableHead>
                                                    <TableHead>{t("priceLabel")}</TableHead>
                                                    <TableHead>{t("stockLabel")}</TableHead>
                                                    <TableHead className="text-right">
                                                        {t("colActions")}
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {product.variants.map((variant) => (
                                                    <VariantRow
                                                        key={variant.id}
                                                        variant={variant}
                                                        canManage={canManage}
                                                        labelFallback={t("variant")}
                                                        onAdjust={setStockTarget}
                                                        onEdit={openEditVariant}
                                                        onDelete={setDeleteTarget}
                                                    />
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </section>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {product ? (
                <>
                    <VariantDialog
                        open={variantOpen}
                        onOpenChange={setVariantOpen}
                        businessId={businessId}
                        productId={product.id}
                        variant={variantTarget}
                    />
                    <StockAdjustDialog
                        open={!!stockTarget}
                        onOpenChange={(next) => {
                            if (!next) setStockTarget(null)
                        }}
                        businessId={businessId}
                        productId={product.id}
                        variant={stockTarget}
                    />
                </>
            ) : null}

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(next) => {
                    if (!next) setDeleteTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("deleteVariantTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {deleteTarget
                                ? t("deleteVariantDesc", {
                                      label: variantLabel(deleteTarget, t("variant")),
                                  })
                                : undefined}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={removeVariant.isPending}
                            onClick={handleDeleteVariant}
                        >
                            {removeVariant.isPending ? t("deleting") : t("delete")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
