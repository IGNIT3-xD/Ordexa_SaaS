"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { Package, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    type ProductDetail,
    type ProductListItem,
} from "@/hooks/useProducts"

const DESCRIPTION_PREVIEW_LIMIT = 25

function formatDescriptionPreview(text: string, maxLength = DESCRIPTION_PREVIEW_LIMIT): string {
    const trimmed = text.trim()
    if (trimmed.length <= maxLength) {
        return trimmed
    }
    return `${trimmed.slice(0, maxLength).trimEnd()}...`
}

export function ArchivedProductsTable({
    products,
    details,
    canManage,
    pendingId,
    onRestore,
}: {
    products: ProductListItem[]
    details: ProductDetail[]
    canManage: boolean
    pendingId: string | null
    onRestore: (product: ProductListItem) => void
}) {
    const t = useTranslations("Archive")
    const detailMap = new Map(details.map((detail) => [detail.id, detail]))

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("colProduct")}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t("colVariants")}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t("colStock")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => {
                        const detail = detailMap.get(product.id)
                        const activeVariants = detail
                            ? detail.variants.filter((variant) => !variant.isDeleted)
                            : null
                        const variantCount = activeVariants
                            ? activeVariants.length
                            : product.variants.length
                        const stock = activeVariants
                            ? activeVariants.reduce((sum, variant) => sum + variant.stock, 0)
                            : product.variants.reduce((sum, variant) => sum + variant.stock, 0)
                        const primary =
                            product.images.find((image) => image.isPrimary) ?? product.images[0]

                        const rawDescription = product.description || t("noDescription")
                        const descriptionPreview = formatDescriptionPreview(rawDescription)

                        return (
                            <TableRow key={product.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <div className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted/60">
                                            {primary ? (
                                                <Image
                                                    src={primary.url}
                                                    alt={product.name}
                                                    fill
                                                    sizes="44px"
                                                    className="object-cover opacity-70 grayscale"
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
                                    </div>
                                </TableCell>
                                <TableCell className="hidden text-sm sm:table-cell">
                                    {variantCount}
                                </TableCell>
                                <TableCell className="hidden text-sm sm:table-cell">
                                    {stock}
                                </TableCell>
                                <TableCell className="text-right">
                                    {canManage ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={pendingId === product.id}
                                            onClick={() => onRestore(product)}
                                        >
                                            <RotateCcw className="size-4" />
                                            {pendingId === product.id
                                                ? t("restoring")
                                                : t("restore")}
                                        </Button>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            {t("ownerOnly")}
                                        </span>
                                    )}
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
