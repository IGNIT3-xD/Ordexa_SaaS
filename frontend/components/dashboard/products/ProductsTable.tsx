"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { Eye, MoreHorizontal, Package, Pencil, Trash2 } from "lucide-react"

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
import { type ProductListItem } from "@/hooks/useProducts"

const LOW_STOCK_THRESHOLD = 5
const DESCRIPTION_PREVIEW_LIMIT = 25

function formatDescriptionPreview(text: string, maxLength = DESCRIPTION_PREVIEW_LIMIT): string {
    const trimmed = text.trim()
    if (trimmed.length <= maxLength) {
        return trimmed
    }
    return `${trimmed.slice(0, maxLength).trimEnd()}...`
}

function StatusBadge({ status }: { status: ProductListItem["status"] }) {
    const t = useTranslations("Products")
    return (
        <span
            className={
                status === "ACTIVE"
                    ? "inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                    : "inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400"
            }
        >
            {status === "ACTIVE" ? t("statusActive") : t("statusArchived")}
        </span>
    )
}

export function ProductsTable({
    products,
    canManage,
    onView,
    onEdit,
    onDelete,
}: {
    products: ProductListItem[]
    canManage: boolean
    onView: (product: ProductListItem) => void
    onEdit: (product: ProductListItem) => void
    onDelete: (product: ProductListItem) => void
}) {
    const t = useTranslations("Products")

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("colProduct")}</TableHead>
                        <TableHead>{t("colStatus")}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t("colVariants")}</TableHead>
                        <TableHead>{t("colStock")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => {
                        const primary = product.images.find((image) => image.isPrimary) ?? product.images[0]
                        const totalStock = product.variants.reduce(
                            (sum, variant) => sum + variant.stock,
                            0
                        )
                        const lowStock = product.variants.some(
                            (variant) => variant.stock <= LOW_STOCK_THRESHOLD
                        )
                        const rawDescription = product.description || t("noDescription")
                        const descriptionPreview = formatDescriptionPreview(rawDescription)

                        return (
                            <TableRow key={product.id}>
                                <TableCell>
                                    <button
                                        type="button"
                                        onClick={() => onView(product)}
                                        className="flex items-center gap-3 text-left cursor-pointer"
                                    >
                                        <div className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted/60">
                                            {primary ? (
                                                <Image
                                                    src={primary.url}
                                                    alt={product.name}
                                                    fill
                                                    sizes="44px"
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <Package className="size-5 text-muted-foreground" />
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate font-medium">{product.name}</p>
                                            <p
                                                title={rawDescription}
                                                className="line-clamp-1 text-xs text-muted-foreground"
                                            >
                                                {descriptionPreview}
                                            </p>
                                        </div>
                                    </button>
                                </TableCell>
                                <TableCell>
                                    <StatusBadge status={product.status} />
                                </TableCell>
                                <TableCell className="hidden text-sm sm:table-cell">
                                    {t("variantsCount", { count: product.variants.length })}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium">{totalStock}</span>
                                        {lowStock ? (
                                            <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                {t("lowStockBadge")}
                                            </span>
                                        ) : null}
                                    </div>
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
                                            <DropdownMenuItem onSelect={() => onView(product)}>
                                                <Eye className="size-4" />
                                                {t("view")}
                                            </DropdownMenuItem>
                                            {canManage ? (
                                                <>
                                                    <DropdownMenuItem
                                                        onSelect={() => onEdit(product)}
                                                    >
                                                        <Pencil className="size-4" />
                                                        {t("edit")}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onSelect={() => onDelete(product)}
                                                    >
                                                        <Trash2 className="size-4" />
                                                        {t("delete")}
                                                    </DropdownMenuItem>
                                                </>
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