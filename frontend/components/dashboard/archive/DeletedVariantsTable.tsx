"use client"

import { useTranslations } from "next-intl"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { type ArchivedVariantEntry, type ProductVariant } from "@/hooks/useProducts"

const formatPrice = (value: string | number) =>
    `৳${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`

const variantLabel = (
    variant: Pick<ProductVariant, "size" | "color" | "sku">,
    fallback: string
) => [variant.size, variant.color].filter(Boolean).join(" / ") || variant.sku || fallback

export function DeletedVariantsTable({
    entries,
    canManage,
    pendingId,
    onRestore,
}: {
    entries: ArchivedVariantEntry[]
    canManage: boolean
    pendingId: string | null
    onRestore: (entry: ArchivedVariantEntry) => void
}) {
    const t = useTranslations("Archive")

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("colProduct")}</TableHead>
                        <TableHead>{t("colVariant")}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t("colPrice")}</TableHead>
                        <TableHead className="hidden sm:table-cell">{t("colStock")}</TableHead>
                        <TableHead className="text-right">{t("colActions")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {entries.map((entry) => {
                        const { variant, product } = entry
                        const label = variantLabel(variant, t("variant"))

                        return (
                            <TableRow key={variant.id}>
                                <TableCell>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="max-w-48 truncate font-medium">
                                            {product.name}
                                        </span>
                                        {product.isDeleted ? (
                                            <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                {t("productArchived")}
                                            </span>
                                        ) : null}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <p className="font-medium">{label}</p>
                                    {variant.sku && variant.sku !== label ? (
                                        <p className="text-xs text-muted-foreground">
                                            {variant.sku}
                                        </p>
                                    ) : null}
                                </TableCell>
                                <TableCell className="hidden text-sm sm:table-cell">
                                    {formatPrice(variant.price)}
                                </TableCell>
                                <TableCell className="hidden text-sm sm:table-cell">
                                    {variant.stock}
                                </TableCell>
                                <TableCell className="text-right">
                                    {canManage ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={pendingId === variant.id}
                                            onClick={() => onRestore(entry)}
                                        >
                                            <RotateCcw className="size-4" />
                                            {pendingId === variant.id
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
