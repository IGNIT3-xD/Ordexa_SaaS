"use client"

import { useState } from "react"
import { isAxiosError } from "axios"
import { useForm } from "@tanstack/react-form"
import { useTranslations } from "next-intl"
import { Check, Sparkles } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import PrimaryButton from "@/components/shared/PrimaryButton"
import { useRouter } from "@/i18n/navigation"
import { useCreateBusiness } from "@/hooks/useBusinessMutations"
import { setLastBusinessId } from "@/lib/last-business"
import { createBusinessSchema } from "@/schema/business/business.schema"

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")

export function BusinessSetupForm() {
    const t = useTranslations("Onboarding")
    const router = useRouter()
    const create = useCreateBusiness()
    const [slugTouched, setSlugTouched] = useState(false)

    const getErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message
            if (Array.isArray(message)) return message.join(", ")
            if (typeof message === "string") return message
        }
        return t("genericError")
    }

    const form = useForm({
        defaultValues: {
            name: "",
            slug: "",
        },

        validators: {
            onBlur: createBusinessSchema.shape.body,
            onSubmit: createBusinessSchema.shape.body,
        },

        onSubmit: async ({ value }) => {
            try {
                const business = await create.mutateAsync(value)
                sessionStorage.setItem("ordexa.pendingWelcome", "1")
                setLastBusinessId(business.id)
                router.replace(`/dashboard/${business.id}`)
            } catch {
                // Mutation error is rendered below the form.
            }
        },
    })

    return (
        <Card className="w-full max-w-5xl overflow-hidden bg-white/40 p-0 backdrop-blur-xl dark:bg-black/40">
            <CardContent className="grid p-0 md:grid-cols-2">
                <div className="hidden flex-col justify-between gap-8 bg-orange-500 p-8 text-white md:flex">
                    <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                        {t("badge")}
                    </div>

                    <div className="space-y-4">
                        <h2 className="font-raleway text-2xl font-semibold leading-snug">
                            {t("sideTitle")}
                        </h2>
                        <p className="text-sm text-white/80">{t("sideDesc")}</p>
                        <ul className="space-y-2 text-sm">
                            {[t("featureCatalog"), t("featureFacebook"), t("featureCourier")].map(
                                (feature) => (
                                    <li key={feature} className="flex items-center gap-2">
                                        <span className="grid size-5 place-items-center rounded-full bg-white/20">
                                            <Check className="size-3" />
                                        </span>
                                        {feature}
                                    </li>
                                )
                            )}
                        </ul>
                    </div>

                    <div className="rounded-xl bg-black/15 p-4">
                        <p className="font-medium">{t("freePlanTitle")}</p>
                        <p className="text-sm text-white/80">{t("freePlanDesc")}</p>
                    </div>
                </div>

                <form
                    className="p-6 md:p-8"
                    onSubmit={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        void form.handleSubmit()
                    }}
                >
                    <div className="mb-6 space-y-2">
                        <h1 className="font-raleway text-2xl font-medium">{t("title")}</h1>
                        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
                    </div>

                    <FieldGroup>
                        <form.Field name="name">
                            {(field) => {
                                const error = field.state.meta.errors[0]?.message

                                return (
                                    <Field>
                                        <FieldLabel htmlFor={field.name}>{t("name")}</FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            placeholder={t("namePlaceholder")}
                                            autoComplete="organization"
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) => {
                                                create.reset()
                                                field.handleChange(event.target.value)
                                                if (!slugTouched) {
                                                    form.setFieldValue(
                                                        "slug",
                                                        slugify(event.target.value)
                                                    )
                                                }
                                            }}
                                            aria-invalid={!!error}
                                            className="rounded-full border border-black/15 dark:border-white/15"
                                        />
                                        {error ? (
                                            <p className="text-sm text-destructive">{error}</p>
                                        ) : null}
                                    </Field>
                                )
                            }}
                        </form.Field>

                        <form.Field name="slug">
                            {(field) => {
                                const error = field.state.meta.errors[0]?.message

                                return (
                                    <Field>
                                        <FieldLabel htmlFor={field.name}>{t("slug")}</FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            placeholder={t("slugPlaceholder")}
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) => {
                                                create.reset()
                                                setSlugTouched(true)
                                                field.handleChange(slugify(event.target.value))
                                            }}
                                            aria-invalid={!!error}
                                            className="rounded-full border border-black/15 dark:border-white/15"
                                        />
                                        {error ? (
                                            <p className="text-sm text-destructive">{error}</p>
                                        ) : (
                                            <FieldDescription>{t("slugHint")}</FieldDescription>
                                        )}
                                    </Field>
                                )
                            }}
                        </form.Field>

                        {create.isError ? (
                            <p role="alert" className="text-center text-sm text-destructive">
                                {getErrorMessage(create.error)}
                            </p>
                        ) : null}

                        <Field>
                            <PrimaryButton
                                type="submit"
                                btnText={create.isPending ? t("creating") : t("createBtn")}
                                isDisable={create.isPending}
                                className="w-full *:w-full"
                            />
                        </Field>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    )
}
