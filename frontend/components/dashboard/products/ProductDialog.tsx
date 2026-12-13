"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { ImagePlus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    useCreateProduct,
    useUpdateProduct,
    type ProductListItem,
} from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"
import {
    createProductSchema,
    updateProductSchema,
} from "@/schema/product/product.schema"

interface EditableProduct {
    id: string
    name: string
    description: string | null
    status: "ACTIVE" | "ARCHIVED"
}

interface ProductDialogProps {
    mode: "create" | "edit"
    businessId?: string
    product?: EditableProduct | ProductListItem | null
    open?: boolean
    onOpenChange?: (open: boolean) => void
    trigger?: React.ReactNode
}

const inputClass = "rounded-full border border-black/15 dark:border-white/15"

export function ProductDialog({
    mode,
    businessId,
    product,
    open,
    onOpenChange,
    trigger,
}: ProductDialogProps) {
    const t = useTranslations("Products")
    const create = useCreateProduct(businessId)
    const update = useUpdateProduct(businessId)
    const mutation = mode === "create" ? create : update

    const [internalOpen, setInternalOpen] = useState(false)
    const controlled = open !== undefined
    const dialogOpen = controlled ? open : internalOpen
    const setDialogOpen = (value: boolean) => {
        if (controlled) onOpenChange?.(value)
        else setInternalOpen(value)
    }

    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [status, setStatus] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE")
    const [price, setPrice] = useState("")
    const [stock, setStock] = useState("")
    const [sku, setSku] = useState("")
    const [size, setSize] = useState("")
    const [color, setColor] = useState("")
    const [files, setFiles] = useState<File[]>([])
    const [error, setError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!dialogOpen) return
        setName(product?.name ?? "")
        setDescription(product?.description ?? "")
        setStatus(product?.status ?? "ACTIVE")
        setPrice("")
        setStock("")
        setSku("")
        setSize("")
        setColor("")
        setFiles([])
        setError(null)
        mutation.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dialogOpen, product, mode])

    const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selected = Array.from(event.target.files ?? [])
        if (fileInputRef.current) fileInputRef.current.value = ""
        if (selected.length === 0) return
        if (files.length + selected.length > 5) {
            setError(t("maxImages"))
            return
        }
        setError(null)
        setFiles((current) => [...current, ...selected])
    }

    const removeFile = (index: number) => {
        setFiles((current) => current.filter((_, i) => i !== index))
    }

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        if (mode === "create") {
            const payload = {
                name: name.trim(),
                description: description.trim() || undefined,
                variants: [
                    {
                        sku: sku.trim() || undefined,
                        size: size.trim() || undefined,
                        color: color.trim() || undefined,
                        price: Number(price),
                        stock: Number(stock),
                    },
                ],
            }
            const parsed = createProductSchema.shape.body.safeParse(payload)
            if (!parsed.success) {
                setError(parsed.error.issues[0]?.message ?? t("invalidForm"))
                return
            }

            try {
                await create.mutateAsync({ ...parsed.data, images: files })
                setDialogOpen(false)
            } catch (err) {
                setError(getApiErrorMessage(err, t("somethingWentWrong")))
            }
            return
        }

        if (!product) return

        const payload = {
            name: name.trim(),
            description: description.trim(),
            status,
        }
        const parsed = updateProductSchema.shape.body.safeParse(payload)
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? t("invalidForm"))
            return
        }

        const patch: {
            name?: string
            description?: string
            status?: "ACTIVE" | "ARCHIVED"
        } = {}
        if (parsed.data.name !== product.name) patch.name = parsed.data.name
        if (parsed.data.description !== (product.description ?? "")) {
            patch.description = parsed.data.description
        }
        if (parsed.data.status !== product.status) patch.status = parsed.data.status

        if (Object.keys(patch).length === 0) {
            setDialogOpen(false)
            return
        }

        try {
            await update.mutateAsync({ productId: product.id, data: patch })
            setDialogOpen(false)
        } catch (err) {
            setError(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    const title = mode === "create" ? t("createTitle") : t("editTitle")
    const descriptionText = mode === "create" ? t("createDesc") : t("editDesc")
    const submitLabel =
        mode === "create"
            ? create.isPending
                ? t("creating")
                : t("create")
            : update.isPending
              ? t("saving")
              : t("save")

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
            <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{descriptionText}</DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor={`${mode}-product-name`}>
                                {t("name")}
                            </FieldLabel>
                            <Input
                                id={`${mode}-product-name`}
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder={t("namePlaceholder")}
                                className={inputClass}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor={`${mode}-product-description`}>
                                {t("description")}
                            </FieldLabel>
                            <Textarea
                                id={`${mode}-product-description`}
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder={t("descriptionPlaceholder")}
                                className="border border-black/15 dark:border-white/15"
                            />
                        </Field>

                        {mode === "edit" ? (
                            <Field>
                                <FieldLabel htmlFor="product-status">{t("status")}</FieldLabel>
                                <select
                                    id="product-status"
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(event.target.value as "ACTIVE" | "ARCHIVED")
                                    }
                                    className="h-8 rounded-full border border-black/15 bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-white/15 dark:bg-input/30"
                                >
                                    <option value="ACTIVE">{t("statusActive")}</option>
                                    <option value="ARCHIVED">{t("statusArchived")}</option>
                                </select>
                            </Field>
                        ) : (
                            <>
                                <div className="space-y-3 rounded-2xl border border-black/10 p-4 dark:border-white/10">
                                    <div>
                                        <p className="text-sm font-medium">{t("initialVariant")}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {t("initialVariantDesc")}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Field>
                                            <FieldLabel htmlFor="create-price">
                                                {t("price")}
                                            </FieldLabel>
                                            <Input
                                                id="create-price"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={price}
                                                onChange={(event) => setPrice(event.target.value)}
                                                placeholder="1500"
                                                className={inputClass}
                                            />
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="create-stock">
                                                {t("stock")}
                                            </FieldLabel>
                                            <Input
                                                id="create-stock"
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={stock}
                                                onChange={(event) => setStock(event.target.value)}
                                                placeholder="10"
                                                className={inputClass}
                                            />
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="create-sku">
                                                {t("sku")}
                                            </FieldLabel>
                                            <Input
                                                id="create-sku"
                                                value={sku}
                                                onChange={(event) => setSku(event.target.value)}
                                                placeholder={t("optional")}
                                                className={inputClass}
                                            />
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="create-size">
                                                {t("size")}
                                            </FieldLabel>
                                            <Input
                                                id="create-size"
                                                value={size}
                                                onChange={(event) => setSize(event.target.value)}
                                                placeholder={t("optional")}
                                                className={inputClass}
                                            />
                                        </Field>
                                        <Field className="col-span-2">
                                            <FieldLabel htmlFor="create-color">
                                                {t("color")}
                                            </FieldLabel>
                                            <Input
                                                id="create-color"
                                                value={color}
                                                onChange={(event) => setColor(event.target.value)}
                                                placeholder={t("optional")}
                                                className={inputClass}
                                            />
                                        </Field>
                                    </div>
                                </div>

                                <Field>
                                    <FieldLabel htmlFor="create-images">
                                        {t("images")}
                                    </FieldLabel>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <ImagePlus className="size-4" />
                                            {t("chooseImages")}
                                        </Button>
                                        <span className="text-xs text-muted-foreground">
                                            {t("imagesSelected", { count: files.length })}
                                        </span>
                                    </div>
                                    <input
                                        ref={fileInputRef}
                                        id="create-images"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={handleFiles}
                                    />
                                    <FieldDescription>{t("imagesHint")}</FieldDescription>
                                    {files.length > 0 ? (
                                        <ul className="space-y-1.5">
                                            {files.map((file, index) => (
                                                <li
                                                    key={`${file.name}-${index}`}
                                                    className="flex items-center justify-between gap-2 rounded-lg border border-black/10 px-3 py-1.5 text-xs dark:border-white/10"
                                                >
                                                    <span className="truncate">{file.name}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile(index)}
                                                        className="text-muted-foreground transition-colors hover:text-destructive"
                                                        aria-label={t("removeImage")}
                                                    >
                                                        <X className="size-3.5" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : null}
                                </Field>
                            </>
                        )}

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
                            {submitLabel}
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
