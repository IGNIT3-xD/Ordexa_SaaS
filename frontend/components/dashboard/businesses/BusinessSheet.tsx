"use client"

import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    useCreateBusiness,
    useUpdateBusiness,
    type Business,
} from "@/hooks/useBusinessMutations"
import { createBusinessSchema, updateBusinessSchema } from "@/schema/business/business.schema"

interface BusinessSheetProps {
    mode: "create" | "edit"
    business?: Business
    open?: boolean
    onOpenChange?: (open: boolean) => void
    trigger?: React.ReactNode
}

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")

export function BusinessSheet({
    mode,
    business,
    open,
    onOpenChange,
    trigger,
}: BusinessSheetProps) {
    const t = useTranslations("Businesses")
    const create = useCreateBusiness()
    const update = useUpdateBusiness()
    const mutation = mode === "create" ? create : update

    const [internalOpen, setInternalOpen] = useState(false)
    const controlled = open !== undefined
    const sheetOpen = controlled ? open : internalOpen
    const setSheetOpen = (value: boolean) => {
        if (controlled) onOpenChange?.(value)
        else setInternalOpen(value)
    }

    const [name, setName] = useState("")
    const [slug, setSlug] = useState("")
    const [slugTouched, setSlugTouched] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        if (!sheetOpen) return
        setName(business?.name ?? "")
        setSlug(business?.slug ?? "")
        setSlugTouched(mode === "edit")
        setErrors({})
        mutation.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sheetOpen, business, mode])

    const getApiErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message
            if (Array.isArray(message)) return message.join(", ")
            if (typeof message === "string") return message
        }
        if (error instanceof Error) return error.message
        return null
    }

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const schema =
            mode === "create" ? createBusinessSchema.shape.body : updateBusinessSchema.shape.body
        const payload = { name: name.trim(), slug: slug.trim() }
        const result = schema.safeParse(payload)

        if (!result.success) {
            const next: Record<string, string> = {}
            for (const issue of result.error.issues) {
                const field = issue.path[0] as string
                if (field && !next[field]) next[field] = issue.message
            }
            setErrors(next)
            return
        }

        setErrors({})

        try {
            if (mode === "create") {
                await create.mutateAsync(payload)
            } else if (business) {
                const patch: { name?: string; slug?: string } = {}
                if (payload.name !== business.name) patch.name = payload.name
                if (payload.slug !== business.slug) patch.slug = payload.slug
                if (Object.keys(patch).length > 0) {
                    await update.mutateAsync({ businessId: business.id, ...patch })
                }
            }
            setSheetOpen(false)
        } catch {
            // handled by mutation state
        }
    }

    const title = mode === "create" ? t("createTitle") : t("editTitle")
    const description = mode === "create" ? t("createDesc") : t("editDesc")
    const submitLabel =
        mode === "create"
            ? create.isPending
                ? t("creating")
                : t("createBtn")
            : update.isPending
                ? t("saving")
                : t("save")

    return (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
            <SheetContent
                side="right"
                className="data-[side=top]:max-h-[85vh]"
            >
                <SheetHeader>
                    <SheetTitle>{title}</SheetTitle>
                    <SheetDescription>{description}</SheetDescription>
                </SheetHeader>
                <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="no-scrollbar overflow-y-auto px-4">
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor={`${mode}-business-name`}>{t("name")}</FieldLabel>
                                <Input
                                    id={`${mode}-business-name`}
                                    name="name"
                                    placeholder={t("namePlaceholder")}
                                    value={name}
                                    onChange={(e) => {
                                        mutation.reset()
                                        setErrors((prev) => ({ ...prev, name: "" }))
                                        setName(e.target.value)
                                        if (mode === "create" && !slugTouched) {
                                            setSlug(slugify(e.target.value))
                                        }
                                    }}
                                    aria-invalid={!!errors.name}
                                    className="rounded-full border border-black/15 dark:border-white/15"
                                />
                                {errors.name ? (
                                    <p className="text-sm text-destructive">{errors.name}</p>
                                ) : null}
                            </Field>

                            <Field>
                                <FieldLabel htmlFor={`${mode}-business-slug`}>{t("slug")}</FieldLabel>
                                <Input
                                    id={`${mode}-business-slug`}
                                    name="slug"
                                    placeholder={t("slugPlaceholder")}
                                    value={slug}
                                    onChange={(e) => {
                                        mutation.reset()
                                        setSlugTouched(true)
                                        setErrors((prev) => ({ ...prev, slug: "" }))
                                        setSlug(slugify(e.target.value))
                                    }}
                                    aria-invalid={!!errors.slug}
                                    className="rounded-full border border-black/15 dark:border-white/15"
                                />
                                {errors.slug ? (
                                    <p className="text-sm text-destructive">{errors.slug}</p>
                                ) : (
                                    <FieldDescription>{t("slugHint")}</FieldDescription>
                                )}
                            </Field>

                            {mutation.isError ? (
                                <p role="alert" className="text-sm text-destructive">
                                    {getApiErrorMessage(mutation.error)}
                                </p>
                            ) : null}
                        </FieldGroup>
                    </div>
                    <SheetFooter>
                        <Button type="submit" disabled={mutation.isPending}>
                            {submitLabel}
                        </Button>
                        <SheetClose asChild>
                            <Button type="button" variant="outline">
                                {t("cancel")}
                            </Button>
                        </SheetClose>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
