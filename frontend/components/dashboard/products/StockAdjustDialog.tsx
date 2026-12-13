"use client"

import { useEffect, useMemo, useState } from "react"
import { useTranslations } from "next-intl"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAdjustStock, type ProductVariant } from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"
import { adjustStockSchema } from "@/schema/product/product.schema"

const inputClass = "rounded-full border border-black/15 dark:border-white/15"

export function StockAdjustDialog({
    open,
    onOpenChange,
    businessId,
    productId,
    variant,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    businessId?: string
    productId: string
    variant: ProductVariant | null
}) {
    const t = useTranslations("Products")
    const adjust = useAdjustStock(businessId)
    const [quantity, setQuantity] = useState("")
    const [reason, setReason] = useState("")
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!open) return
        setQuantity("")
        setReason("")
        setError(null)
        adjust.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, variant])

    const delta = Number(quantity)
    const nextStock = useMemo(() => {
        if (!variant || !Number.isFinite(delta) || delta === 0) return null
        return variant.stock + delta
    }, [delta, variant])

    if (!variant) return null

    const label =
        [variant.size, variant.color].filter(Boolean).join(" / ") || variant.sku || t("variant")

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        const parsed = adjustStockSchema.shape.body.safeParse({
            quantity,
            reason,
        })
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? t("invalidForm"))
            return
        }

        try {
            await adjust.mutateAsync({
                variantId: variant.id,
                productId,
                quantity: parsed.data.quantity,
                reason: parsed.data.reason,
            })
            onOpenChange(false)
        } catch (err) {
            setError(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("stockTitle")}</DialogTitle>
                    <DialogDescription>
                        {t("stockDesc", { label })}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-sm">
                            <span className="text-muted-foreground">{t("currentStock")}</span>
                            <span className="font-semibold">{variant.stock}</span>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="stock-quantity">{t("quantity")}</FieldLabel>
                            <Input
                                id="stock-quantity"
                                type="number"
                                step="1"
                                value={quantity}
                                onChange={(event) => setQuantity(event.target.value)}
                                placeholder="e.g. 10 or -3"
                                className={inputClass}
                            />
                            <FieldDescription>{t("quantityHint")}</FieldDescription>
                            {nextStock !== null ? (
                                <p
                                    className={
                                        nextStock < 0
                                            ? "flex items-center gap-1 text-xs font-medium text-destructive"
                                            : "flex items-center gap-1 text-xs font-medium text-muted-foreground"
                                    }
                                >
                                    {delta > 0 ? (
                                        <ArrowUpRight className="size-3.5" />
                                    ) : (
                                        <ArrowDownRight className="size-3.5" />
                                    )}
                                    {t("nextStock", { count: nextStock })}
                                </p>
                            ) : null}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="stock-reason">{t("reason")}</FieldLabel>
                            <Input
                                id="stock-reason"
                                value={reason}
                                onChange={(event) => setReason(event.target.value)}
                                placeholder={t("reasonPlaceholder")}
                                className={inputClass}
                            />
                        </Field>
                        {error ? (
                            <p role="alert" className="text-sm text-destructive">
                                {error}
                            </p>
                        ) : null}
                    </FieldGroup>
                    <DialogFooter className="mt-4">
                        <Button
                            type="submit"
                            disabled={adjust.isPending}
                            className="bg-orange-500"
                        >
                            {adjust.isPending ? t("updating") : t("updateStock")}
                        </Button>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                {t("cancel")}
                            </Button>
                        </DialogClose>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
