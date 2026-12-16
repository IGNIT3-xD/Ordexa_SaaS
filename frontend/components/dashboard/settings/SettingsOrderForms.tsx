"use client"

import { useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"
import { Copy, ExternalLink, Link2, Plus, RefreshCw, Send } from "lucide-react"
import { toast } from "sonner"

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
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
    useCreateOrderForm,
    useGenerateFormToken,
    useGetAllFormList,
    useUpdateFormStatus,
    type OrderForm,
} from "@/hooks/useOrderForm"
import { getPublicOrderUrl } from "@/lib/public-order-url"
import { createFormSchema } from "@/schema/order/form.schema"
import { SendOrderLinkDialog } from "@/components/dashboard/settings/SendOrderLinkDialog"

const publicUrl = (token: string) => getPublicOrderUrl(token)

function CreateFormDialog({
    businessId,
    trigger,
}: {
    businessId?: string
    trigger: React.ReactNode
}) {
    const t = useTranslations("Settings")
    const create = useCreateOrderForm(businessId)
    const [open, setOpen] = useState(false)
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [error, setError] = useState<string | null>(null)

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        const payload = {
            name: name.trim(),
            description: description.trim() || undefined,
        }
        const result = createFormSchema.shape.body.safeParse(payload)
        if (!result.success) {
            setError(result.error.issues[0]?.message ?? t("invalidForm"))
            return
        }

        try {
            await create.mutateAsync(result.data)
            setName("")
            setDescription("")
            setOpen(false)
        } catch (err) {
            if (isAxiosError(err)) {
                const message = err.response?.data?.message
                if (Array.isArray(message)) setError(message.join(", "))
                else if (typeof message === "string") setError(message)
                else setError(err.message)
            } else {
                setError(t("somethingWentWrong"))
            }
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("createFormTitle")}</DialogTitle>
                    <DialogDescription>{t("createFormDesc")}</DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="order-form-name">{t("formName")}</FieldLabel>
                            <Input
                                id="order-form-name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder={t("formNamePlaceholder")}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="order-form-description">
                                {t("formDescription")}
                            </FieldLabel>
                            <Input
                                id="order-form-description"
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder={t("formDescriptionPlaceholder")}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            <FieldDescription>{t("formDescriptionHint")}</FieldDescription>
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
                            disabled={create.isPending}
                            className="bg-orange-500"
                        >
                            {create.isPending ? t("creating") : t("createForm")}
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

function FormRow({
    form,
    businessId,
    canManage,
}: {
    form: OrderForm
    businessId?: string
    canManage: boolean
}) {
    const t = useTranslations("Settings")
    const generate = useGenerateFormToken(businessId)
    const updateStatus = useUpdateFormStatus(businessId)

    const latestToken =
        form.tokens.find((token) => !token.revokedAt && !token.expiresAt)?.token ??
        form.tokens.find((token) => !token.revokedAt)?.token ??
        null

    const copyLink = async (token: string) => {
        try {
            await navigator.clipboard.writeText(publicUrl(token))
            toast.success(t("linkCopied"))
        } catch {
            toast.error(t("copyFailed"))
        }
    }

    const handleGenerate = async () => {
        try {
            const result = await generate.mutateAsync(form.id)
            await navigator.clipboard.writeText(publicUrl(result.rawToken))
            toast.success(t("linkCopied"))
        } catch {
            // handled by global error state
        }
    }

    return (
        <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-medium">{form.name}</p>
                        <span
                            className={
                                form.isActive
                                    ? "inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                                    : "inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400"
                            }
                        >
                            {form.isActive ? t("active") : t("inactive")}
                        </span>
                    </div>
                    {form.description ? (
                        <p className="mt-1 text-sm text-muted-foreground">{form.description}</p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span>{t("submissionsCount", { count: form._count.submissions })}</span>
                        <span>{t("linksCount", { count: form._count.tokens })}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {latestToken ? (
                        <>
                            <Button variant="outline" size="sm" onClick={() => copyLink(latestToken)}>
                                <Copy className="size-4" />
                                {t("copyLink")}
                            </Button>
                            <Button asChild variant="outline" size="sm">
                                <a
                                    href={publicUrl(latestToken)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="size-4" />
                                    {t("openForm")}
                                </a>
                            </Button>
                        </>
                    ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Link2 className="size-4" />
                            {t("noLinkYet")}
                        </span>
                    )}

                    {canManage ? (
                        <>
                            <SendOrderLinkDialog
                                formId={form.id}
                                businessId={businessId}
                                trigger={
                                    <Button variant="outline" size="sm">
                                        <Send className="size-4" />
                                        {t("sendViaMessenger")}
                                    </Button>
                                }
                            />
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleGenerate}
                                disabled={generate.isPending}
                            >
                                <RefreshCw
                                    className={generate.isPending ? "size-4 animate-spin" : "size-4"}
                                />
                                {t("newLink")}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    updateStatus.mutate({
                                        formId: form.id,
                                        isActive: !form.isActive,
                                    })
                                }
                                disabled={updateStatus.isPending}
                            >
                                {form.isActive ? t("disable") : t("enable")}
                            </Button>
                        </>
                    ) : null}
                </div>
            </div>
        </div>
    )
}

export function SettingsOrderForms({
    businessId,
    canManage,
}: {
    businessId?: string
    canManage: boolean
}) {
    const t = useTranslations("Settings")
    const { data, isLoading, isError } = useGetAllFormList(businessId)
    const forms = data ?? []

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <CardTitle>{t("orderFormsTitle")}</CardTitle>
                        <CardDescription>{t("orderFormsDesc")}</CardDescription>
                    </div>
                    {canManage ? (
                        <CreateFormDialog
                            businessId={businessId}
                            trigger={
                                <Button className="bg-orange-500">
                                    <Plus className="size-4" />
                                    {t("createForm")}
                                </Button>
                            }
                        />
                    ) : null}
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-24 w-full rounded-2xl" />
                    ))
                ) : isError ? (
                    <p className="text-sm text-destructive">{t("loadError")}</p>
                ) : forms.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-black/15 p-8 text-center dark:border-white/15">
                        <p className="font-medium">{t("noForms")}</p>
                        <p className="text-sm text-muted-foreground">{t("noFormsDesc")}</p>
                    </div>
                ) : (
                    forms.map((form) => (
                        <FormRow
                            key={form.id}
                            form={form}
                            businessId={businessId}
                            canManage={canManage}
                        />
                    ))
                )}
            </CardContent>
        </Card>
    )
}
