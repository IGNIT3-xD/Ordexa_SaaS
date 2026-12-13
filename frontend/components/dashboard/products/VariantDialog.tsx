"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"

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
import {
    useAddVariant,
    useUpdateVariant,
    type ProductVariant,
} from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"
import { addVariantSchema, updateVariantSchema } from "@/schema/product/product.schema"

const inputClass = "rounded-full border border-black/15 dark:border-white/15"

export function VariantDialog({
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
    variant?: ProductVariant | null
}) {
    const t = useTranslations("Products")
    const add = useAddVariant(businessId)
    const update = useUpdateVariant(businessId)
    const isEdit = !!variant
    const mutation = isEdit ? update : add

    const [sku, setSku] = useState("")
    const [size, setSize] = useState("")
    const [color, setColor] = useState("")
    const [price, setPrice] = useState("")
    const [stock, setStock] = useState("")
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!open) return
        setSku(variant?.sku ?? "")
        setSize(variant?.size ?? "")
        setColor(variant?.color ?? "")
        setPrice(variant ? String(Number(variant.price)) : "")
        setStock(variant ? String(variant.stock) : "")
        setError(null)
        mutation.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, variant])

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        if (isEdit && variant) {
            const payload = {
                sku: sku.trim(),
                size: size.trim(),
                color: color.trim(),
                price: Number(price),
            }
            const parsed = updateVariantSchema.shape.body.safeParse(payload)
            if (!parsed.success) {
                setError(parsed.error.issues[0]?.message ?? t("invalidForm"))
                return
            }

            try {
                await update.mutateAsync({
                    variantId: variant.id,
                    productId,
                    data: parsed.data,
                })
                onOpenChange(false)
            } catch (err) {
                setError(getApiErrorMessage(err, t("somethingWentWrong")))
            }
            return
        }

        const payload = {
            sku: sku.trim() || undefined,
            size: size.trim() || undefined,
            color: color.trim() || undefined,
            price: Number(price),
            stock: Number(stock),
        }
        const parsed = addVariantSchema.shape.body.safeParse(payload)
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? t("invalidForm"))
            return
        }

        try {
            await add.mutateAsync({ productId, data: parsed.data })
            onOpenChange(false)
        } catch (err) {
            setError(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEdit ? t("variantEditTitle") : t("variantTitle")}</DialogTitle>
                    <DialogDescription>
                        {isEdit ? t("variantEditDesc") : t("variantDesc")}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <div className="grid grid-cols-2 gap-3">
                            <Field>
                                <FieldLabel htmlFor="variant-size">{t("size")}</FieldLabel>
                                <Input
                                    id="variant-size"
                                    value={size}
                                    onChange={(event) => setSize(event.target.value)}
                                    placeholder={t("optional")}
                                    className={inputClass}
                                />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="variant-color">{t("color")}</FieldLabel>
                                <Input
                                    id="variant-color"
                                    value={color}
                                    onChange={(event) => setColor(event.target.value)}
                                    placeholder={t("optional")}
                                    className={inputClass}
                                />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="variant-sku">{t("sku")}</FieldLabel>
                            <Input
                                id="variant-sku"
                                value={sku}
                                onChange={(event) => setSku(event.target.value)}
                                placeholder={t("optional")}
                                className={inputClass}
                            />
                        </Field>
                        <div className="grid grid-cols-2 gap-3">
                            <Field>
                                <FieldLabel htmlFor="variant-price">{t("price")}</FieldLabel>
                                <Input
                                    id="variant-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={price}
                                    onChange={(event) => setPrice(event.target.value)}
                                    placeholder="1500"
                                    className={inputClass}
                                />
                            </Field>
                            {isEdit ? null : (
                                <Field>
                                    <FieldLabel htmlFor="variant-stock">{t("stock")}</FieldLabel>
                                    <Input
                                        id="variant-stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={stock}
                                        onChange={(event) => setStock(event.target.value)}
                                        placeholder="10"
                                        className={inputClass}
                                    />
                                </Field>
                            )}
                        </div>
                        {isEdit ? (
                            <FieldDescription>{t("variantStockHint")}</FieldDescription>
                        ) : null}
                        {error ? (
                            <p role="alert" className="text-sm text-destructive">
                                {error}
                            </p>
                        ) : null}
                    </FieldGroup>
                    <DialogFooter className="mt-4">
                        <Button
                            type="submit"
                            disabled={mutation.isPending}
                            className="bg-orange-500"
                        >
                            {mutation.isPending
                                ? t("saving")
                                : isEdit
                                  ? t("save")
                                  : t("addVariant")}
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
