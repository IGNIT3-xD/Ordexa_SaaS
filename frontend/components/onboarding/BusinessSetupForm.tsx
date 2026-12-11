"use client"

import { useState } from "react"
import Image from "next/image"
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
            <CardContent className="p-0 md:p-0">
                {/* Card header: title + short description */}
                <div className="px-6 pt-6 pb-2 md:px-8 md:pt-8">
                    <div className="mb-6 space-y-2">
                        <h1 className="font-raleway text-2xl font-medium">{t("title")}</h1>
                        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 items-start">
                        {/* Left: SVG animation */}
                        <div className="flex flex-col items-center justify-center gap-4 p-4 md:p-6">
                            <Image
                                src="/StoreCraftMotion.svg"
                                alt="Store crafting animation"
                                width={400}
                                height={300}
                                className="w-full max-w-md h-auto object-contain"
                                priority
                            />
                            <div className="text-center text-sm text-muted-foreground">
                                {t("sideDesc")}
                            </div>
                        </div>

                        {/* Right: form */}
                        <form
                            className="p-6 md:p-8"
                            onSubmit={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                void form.handleSubmit()
                            }}
                        >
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
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
