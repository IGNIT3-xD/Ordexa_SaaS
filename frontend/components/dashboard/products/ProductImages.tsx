"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { ImagePlus, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"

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
    useDeleteProductImage,
    useSetPrimaryImage,
    useUploadProductImages,
    type ProductImage,
} from "@/hooks/useProducts"
import { getApiErrorMessage } from "@/lib/api-error"

export function ProductImages({
    productId,
    businessId,
    images,
    canManage,
}: {
    productId: string
    businessId?: string
    images: ProductImage[]
    canManage: boolean
}) {
    const t = useTranslations("Products")
    const upload = useUploadProductImages(businessId)
    const setPrimary = useSetPrimaryImage(businessId)
    const remove = useDeleteProductImage(businessId)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [deleteTarget, setDeleteTarget] = useState<ProductImage | null>(null)

    const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const selected = Array.from(event.target.files ?? [])
        if (fileInputRef.current) fileInputRef.current.value = ""
        if (selected.length === 0) return
        if (selected.length > 5) {
            toast.error(t("maxImages"))
            return
        }

        try {
            await upload.mutateAsync({ productId, files: selected })
        } catch (err) {
            toast.error(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    const handleDelete = async (event: React.MouseEvent) => {
        event.preventDefault()
        if (!deleteTarget) return
        try {
            await remove.mutateAsync({ productId, imageId: deleteTarget.id })
            setDeleteTarget(null)
        } catch (err) {
            toast.error(getApiErrorMessage(err, t("somethingWentWrong")))
        }
    }

    return (
        <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="text-sm font-semibold">{t("imagesTitle")}</h3>
                    <p className="text-xs text-muted-foreground">{t("imagesManageHint")}</p>
                </div>
                {canManage ? (
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={upload.isPending}
                        >
                            <ImagePlus className="size-4" />
                            {upload.isPending ? t("uploading") : t("uploadImages")}
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleFiles}
                        />
                    </>
                ) : null}
            </div>

            {images.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 px-4 py-8 text-center text-sm text-muted-foreground dark:border-white/15">
                    {t("noImages")}
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {images.map((image) => (
                        <div
                            key={image.id}
                            className="group relative overflow-hidden rounded-xl border border-black/10 bg-muted/30 dark:border-white/10"
                        >
                            <div className="relative aspect-square">
                                <Image
                                    src={image.url}
                                    alt={t("productImageAlt")}
                                    fill
                                    sizes="(max-width: 640px) 33vw, 180px"
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            </div>
                            {image.isPrimary ? (
                                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                                    <Star className="size-2.5 fill-current" />
                                    {t("primary")}
                                </span>
                            ) : null}
                            {canManage ? (
                                <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-end gap-1">
                                    {image.isPrimary ? null : (
                                        <Button
                                            type="button"
                                            size="icon-xs"
                                            variant="secondary"
                                            className="shadow"
                                            onClick={() =>
                                                setPrimary.mutate({
                                                    productId,
                                                    imageId: image.id,
                                                })
                                            }
                                            disabled={setPrimary.isPending}
                                            aria-label={t("setPrimary")}
                                        >
                                            <Star className="size-4" />
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        className="shadow"
                                        variant={"secondary"}
                                        onClick={() => setDeleteTarget(image)}
                                        aria-label={t("deleteImage")}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                    ))}
                </div>
            )}

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null)
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("deleteImageTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>{t("deleteImageDesc")}</AlertDialogDescription>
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
        </section>
    )
}
