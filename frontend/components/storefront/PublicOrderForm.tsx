"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import {
    CheckCircle2,
    Minus,
    Package,
    Plus,
    RefreshCw,
    ShieldCheck,
    ShoppingBag,
    Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
    usePublicForm,
    useSubmitPublicOrder,
    type PublicProductVariant,
} from "@/hooks/usePublicOrder"
import { getApiErrorMessage } from "@/lib/api-error"
import { cn } from "@/lib/utils"

const formatPrice = (value: string | number) =>
    `৳${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`

const variantLabel = (
    variant: Pick<PublicProductVariant, "size" | "color">,
    fallback: string
) => [variant.size, variant.color].filter(Boolean).join(" / ") || fallback

const inputClass =
    "h-11 rounded-xl border border-black/15 bg-background px-3 dark:border-white/15"

type FieldErrors = Partial<Record<"customerName" | "customerPhone" | "deliveryAddress" | "items", string>>

export function PublicOrderForm({ token }: { token: string }) {
    const t = useTranslations("Storefront")
    const { data, isLoading, isError, refetch } = usePublicForm(token)
    const submit = useSubmitPublicOrder(token)

    const [quantities, setQuantities] = useState<Record<string, number>>({})
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [deliveryAddress, setDeliveryAddress] = useState("")
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [submitted, setSubmitted] = useState(false)

    const products = data?.products ?? []

    const variantById = useMemo(() => {
        const map = new Map<string, PublicProductVariant>()
        for (const product of products) {
            for (const variant of product.variants) map.set(variant.id, variant)
        }
        return map
    }, [products])

    const selectedItems = useMemo(() => {
        const items: {
            productId: string
            productName: string
            variant: PublicProductVariant
            quantity: number
        }[] = []

        for (const product of products) {
            for (const variant of product.variants) {
                const quantity = quantities[variant.id] ?? 0
                if (quantity > 0) {
                    items.push({
                        productId: product.id,
                        productName: product.name,
                        variant,
                        quantity,
                    })
                }
            }
        }
        return items
    }, [products, quantities])

    const subtotal = selectedItems.reduce(
        (sum, item) => sum + Number(item.variant.price) * item.quantity,
        0
    )

    const setQuantity = (variant: PublicProductVariant, next: number) => {
        const clamped = Number.isFinite(next)
            ? Math.min(Math.max(Math.trunc(next), 0), variant.stock)
            : 0
        setQuantities((current) => ({ ...current, [variant.id]: clamped }))
        setFieldErrors((current) => ({ ...current, items: undefined }))
    }

    const validate = () => {
        const errors: FieldErrors = {}

        if (customerName.trim().length < 2) errors.customerName = t("nameRequired")
        if (customerPhone.replace(/\D/g, "").length < 10) {
            errors.customerPhone = t("phoneInvalid")
        }
        if (deliveryAddress.trim().length < 5) errors.deliveryAddress = t("addressRequired")
        if (selectedItems.length === 0) {
            errors.items = t("selectItemRequired")
        } else if (
            selectedItems.some((item) => {
                const liveVariant = variantById.get(item.variant.id)
                return !liveVariant || item.quantity > liveVariant.stock || item.quantity < 1
            })
        ) {
            errors.items = t("quantityExceeded")
        }

        setFieldErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setSubmitError(null)
        if (!validate() || submit.isPending) return

        const psid = new URLSearchParams(window.location.search).get("psid")?.trim()

        try {
            await submit.mutateAsync({
                customerName: customerName.trim(),
                customerPhone: customerPhone.trim(),
                deliveryAddress: deliveryAddress.trim(),
                ...(psid ? { psid } : {}),
                items: selectedItems.map((item) => ({
                    variantId: item.variant.id,
                    quantity: item.quantity,
                })),
            })
            setSubmitted(true)
            setQuantities({})
            setCustomerName("")
            setCustomerPhone("")
            setDeliveryAddress("")
            setFieldErrors({})
        } catch (error) {
            setSubmitError(getApiErrorMessage(error, t("somethingWentWrong")))
        }
    }

    if (isLoading) {
        return (
            <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
                <div className="space-y-3">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-9 w-64 max-w-full" />
                    <Skeleton className="h-4 w-96 max-w-full" />
                </div>
                <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
                    <div className="space-y-4">
                        {[1, 2].map((index) => (
                            <Skeleton key={index} className="h-52 w-full rounded-2xl" />
                        ))}
                    </div>
                    <Skeleton className="h-96 w-full rounded-2xl" />
                </div>
            </main>
        )
    }

    if (isError || !data) {
        return (
            <main className="flex min-h-svh items-center justify-center px-4 py-10">
                <div className="w-full max-w-md space-y-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
                    <p className="font-semibold text-destructive">{t("loadError")}</p>
                    <p className="text-sm text-muted-foreground">{t("loadErrorDesc")}</p>
                    <Button variant="outline" onClick={() => void refetch()}>
                        <RefreshCw className="size-4" />
                        {t("retry")}
                    </Button>
                </div>
            </main>
        )
    }

    if (submitted) {
        return (
            <main className="flex min-h-svh items-center justify-center px-4 py-10">
                <div className="w-full max-w-md space-y-4 rounded-2xl border border-black/10 bg-card p-8 text-center shadow-sm dark:border-white/10">
                    <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-8" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="font-raleway text-2xl font-semibold">{t("successTitle")}</h1>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            {t("successDesc")}
                        </p>
                    </div>
                    <Button
                        className="bg-orange-500"
                        onClick={() => setSubmitted(false)}
                    >
                        {t("placeAnother")}
                    </Button>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-svh">
            <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <header className="space-y-4 pb-8">
                    <div className="flex items-center gap-3">
                        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-orange-500/10 text-base font-bold text-orange-600 dark:text-orange-400">
                            {data.businessName.trim().charAt(0).toUpperCase() || "O"}
                        </div>
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-600 dark:text-orange-400">
                                {t("storefront")}
                            </p>
                            <p className="truncate text-sm font-medium">{data.businessName}</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h1 className="font-raleway text-3xl font-semibold tracking-tight sm:text-4xl">
                            {data.formName}
                        </h1>
                        {data.formDescription ? (
                            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                                {data.formDescription}
                            </p>
                        ) : null}
                    </div>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
                    <section className="space-y-4" aria-label={t("productsHeading")}>
                        <div>
                            <h2 className="font-raleway text-xl font-semibold">
                                {t("productsHeading")}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {t("productsHint")}
                            </p>
                        </div>

                        {products.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-black/15 px-6 py-14 text-center dark:border-white/15">
                                <Package className="size-8 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">{t("noProductsTitle")}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {t("noProductsDesc")}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            products.map((product) => {
                                const primaryImage = product.images[0]
                                const hasAvailableVariant = product.variants.some(
                                    (variant) => variant.stock > 0
                                )

                                return (
                                    <Card
                                        key={product.id}
                                        className="overflow-hidden rounded-2xl bg-card/80 backdrop-blur"
                                    >
                                        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                                            <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-xl bg-muted/60 sm:aspect-square sm:w-44">
                                                {primaryImage ? (
                                                    <Image
                                                        src={primaryImage.url}
                                                        alt={product.name}
                                                        fill
                                                        sizes="(max-width: 640px) 100vw, 176px"
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="grid size-full place-items-center text-muted-foreground">
                                                        <Package className="size-8" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1 space-y-4">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h3 className="truncate text-lg font-semibold">
                                                            {product.name}
                                                        </h3>
                                                        {product.description ? (
                                                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                                                {product.description}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                    {!hasAvailableVariant ? (
                                                        <span className="inline-flex items-center rounded-full bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
                                                            {t("unavailable")}
                                                        </span>
                                                    ) : null}
                                                </div>

                                                <div className="divide-y divide-black/5 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
                                                    {product.variants.length === 0 ? (
                                                        <p className="px-3 py-3 text-sm text-muted-foreground">
                                                            {t("noVariantsAvailable")}
                                                        </p>
                                                    ) : (
                                                        product.variants.map((variant) => {
                                                            const label = variantLabel(
                                                                variant,
                                                                t("variantFallback")
                                                            )
                                                            const available = variant.stock > 0
                                                            const quantity =
                                                                quantities[variant.id] ?? 0

                                                            return (
                                                                <div
                                                                    key={variant.id}
                                                                    className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5"
                                                                >
                                                                    <div className="min-w-0">
                                                                        <p className="truncate text-sm font-medium">
                                                                            {label}
                                                                        </p>
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {formatPrice(variant.price)}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <span
                                                                            className={cn(
                                                                                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                                                                                available
                                                                                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                                                    : "bg-red-500/10 text-red-600 dark:text-red-400"
                                                                            )}
                                                                        >
                                                                            {available
                                                                                ? t("available")
                                                                                : t("outOfStock")}
                                                                        </span>
                                                                        <div className="flex items-center gap-1">
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                size="icon-sm"
                                                                                disabled={
                                                                                    !available ||
                                                                                    quantity <= 0
                                                                                }
                                                                                onClick={() =>
                                                                                    setQuantity(
                                                                                        variant,
                                                                                        quantity - 1
                                                                                    )
                                                                                }
                                                                                aria-label={`${t("decreaseQuantity")}: ${label}`}
                                                                            >
                                                                                <Minus className="size-3.5" />
                                                                            </Button>
                                                                            <Input
                                                                                type="number"
                                                                                min={0}
                                                                                value={quantity}
                                                                                disabled={!available}
                                                                                onChange={(event) =>
                                                                                    setQuantity(
                                                                                        variant,
                                                                                        Number(event.target.value)
                                                                                    )
                                                                                }
                                                                                aria-label={`${t("quantity")}: ${label}`}
                                                                                className="h-8 w-14 rounded-lg text-center"
                                                                            />
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                size="icon-sm"
                                                                                disabled={
                                                                                    !available ||
                                                                                    quantity >= variant.stock
                                                                                }
                                                                                onClick={() =>
                                                                                    setQuantity(
                                                                                        variant,
                                                                                        quantity + 1
                                                                                    )
                                                                                }
                                                                                aria-label={`${t("increaseQuantity")}: ${label}`}
                                                                            >
                                                                                <Plus className="size-3.5" />
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )
                            })
                        )}
                    </section>

                    <aside className="lg:sticky lg:top-6">
                        <Card className="rounded-2xl bg-card/80 backdrop-blur">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 font-raleway text-lg">
                                    <ShoppingBag className="size-5 text-orange-500" />
                                    {t("yourItems")}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                                    {selectedItems.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-black/15 px-4 py-6 text-center dark:border-white/15">
                                            <p className="text-sm font-medium">{t("noItems")}</p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {t("noItemsHint")}
                                            </p>
                                        </div>
                                    ) : (
                                        <ul className="space-y-3">
                                            {selectedItems.map((item) => (
                                                <li
                                                    key={item.variant.id}
                                                    className="flex items-start justify-between gap-3"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium">
                                                            {item.productName}
                                                        </p>
                                                        <p className="truncate text-xs text-muted-foreground">
                                                            {variantLabel(
                                                                item.variant,
                                                                t("variantFallback")
                                                            )}{" "}
                                                            × {item.quantity}
                                                        </p>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1">
                                                        <span className="text-sm font-medium">
                                                            {formatPrice(
                                                                Number(item.variant.price) *
                                                                    item.quantity
                                                            )}
                                                        </span>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-xs"
                                                            onClick={() =>
                                                                setQuantity(item.variant, 0)
                                                            }
                                                            aria-label={t("removeItem")}
                                                        >
                                                            <Trash2 className="size-3.5 text-muted-foreground" />
                                                        </Button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div className="flex items-center justify-between border-t border-black/10 pt-3 dark:border-white/10">
                                        <span className="text-sm font-medium">
                                            {t("estimatedTotal")}
                                        </span>
                                        <span className="font-raleway text-lg font-semibold">
                                            {formatPrice(subtotal)}
                                        </span>
                                    </div>
                                    <p className="-mt-3 text-xs text-muted-foreground">
                                        {t("totalNote")}
                                    </p>

                                    {fieldErrors.items ? (
                                        <p role="alert" className="text-sm text-destructive">
                                            {fieldErrors.items}
                                        </p>
                                    ) : null}

                                    <div className="space-y-4 border-t border-black/10 pt-4 dark:border-white/10">
                                        <h3 className="text-sm font-semibold">
                                            {t("customerDetails")}
                                        </h3>
                                        <Field>
                                            <FieldLabel htmlFor="customer-name">
                                                {t("customerName")}
                                            </FieldLabel>
                                            <Input
                                                id="customer-name"
                                                autoComplete="name"
                                                value={customerName}
                                                onChange={(event) => {
                                                    setCustomerName(event.target.value)
                                                    setFieldErrors((current) => ({
                                                        ...current,
                                                        customerName: undefined,
                                                    }))
                                                }}
                                                placeholder={t("namePlaceholder")}
                                                aria-invalid={!!fieldErrors.customerName}
                                                className={inputClass}
                                            />
                                            {fieldErrors.customerName ? (
                                                <p role="alert" className="text-sm text-destructive">
                                                    {fieldErrors.customerName}
                                                </p>
                                            ) : null}
                                        </Field>

                                        <Field>
                                            <FieldLabel htmlFor="customer-phone">
                                                {t("customerPhone")}
                                            </FieldLabel>
                                            <Input
                                                id="customer-phone"
                                                type="tel"
                                                autoComplete="tel"
                                                value={customerPhone}
                                                onChange={(event) => {
                                                    setCustomerPhone(event.target.value)
                                                    setFieldErrors((current) => ({
                                                        ...current,
                                                        customerPhone: undefined,
                                                    }))
                                                }}
                                                placeholder={t("phonePlaceholder")}
                                                aria-invalid={!!fieldErrors.customerPhone}
                                                className={inputClass}
                                            />
                                            {fieldErrors.customerPhone ? (
                                                <p role="alert" className="text-sm text-destructive">
                                                    {fieldErrors.customerPhone}
                                                </p>
                                            ) : null}
                                        </Field>

                                        <Field>
                                            <FieldLabel htmlFor="delivery-address">
                                                {t("deliveryAddress")}
                                            </FieldLabel>
                                            <Textarea
                                                id="delivery-address"
                                                autoComplete="street-address"
                                                value={deliveryAddress}
                                                onChange={(event) => {
                                                    setDeliveryAddress(event.target.value)
                                                    setFieldErrors((current) => ({
                                                        ...current,
                                                        deliveryAddress: undefined,
                                                    }))
                                                }}
                                                placeholder={t("addressPlaceholder")}
                                                aria-invalid={!!fieldErrors.deliveryAddress}
                                                className="min-h-24 rounded-xl border border-black/15 px-3 py-2 dark:border-white/15"
                                            />
                                            {fieldErrors.deliveryAddress ? (
                                                <p role="alert" className="text-sm text-destructive">
                                                    {fieldErrors.deliveryAddress}
                                                </p>
                                            ) : null}
                                        </Field>
                                    </div>

                                    {submitError ? (
                                        <p
                                            role="alert"
                                            className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                                        >
                                            {submitError}
                                        </p>
                                    ) : null}

                                    <Button
                                        type="submit"
                                        disabled={submit.isPending}
                                        className="h-11 w-full bg-orange-500 text-base"
                                    >
                                        {submit.isPending ? t("submitting") : t("submitOrder")}
                                    </Button>

                                    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                                        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                        {t("privacyNote")}
                                    </p>
                                </form>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </main>
    )
}
