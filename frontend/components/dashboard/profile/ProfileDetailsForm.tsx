"use client"

import { useEffect, useRef, useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import PrimaryButton from "@/components/shared/PrimaryButton"
import { useAuth } from "@/providers/auth-provider"
import { useUpdateNameEmail } from "@/hooks/useAuthMutations"
import { useRouter } from "@/i18n/navigation"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ProfileDetailsForm() {
    const t = useTranslations("Profile")
    const router = useRouter()
    const { user } = useAuth()
    const update = useUpdateNameEmail()

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [currentPassword, setCurrentPassword] = useState("")
    const [errors, setErrors] = useState<Record<string, string>>({})
    const initializedFor = useRef<string | null>(null)

    useEffect(() => {
        if (!user || initializedFor.current === user.id) return
        initializedFor.current = user.id
        setName(user.name ?? "")
        setEmail(user.email ?? "")
        setCurrentPassword("")
        setErrors({})
    }, [user])

    const nameChanged = name.trim() !== (user?.name ?? "").trim()
    const emailChanged =
        email.trim().toLowerCase() !== (user?.email ?? "").trim().toLowerCase()

    const getApiErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message
            if (Array.isArray(message)) return message.join(", ")
            if (typeof message === "string") return message
        }
        return t("genericError")
    }

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const next: Record<string, string> = {}
        if (nameChanged && name.trim().length < 2) next.name = t("nameError")
        if (emailChanged) {
            if (!EMAIL_RE.test(email.trim())) next.email = t("emailError")
            if (!currentPassword) next.currentPassword = t("currentPasswordRequired")
        }

        if (Object.keys(next).length > 0) {
            setErrors(next)
            return
        }

        if (!nameChanged && !emailChanged) {
            toast.info(t("noChanges"))
            return
        }

        setErrors({})

        const payload: { name?: string; email?: string; currentPassword?: string } = {}
        if (nameChanged) payload.name = name.trim()
        if (emailChanged) {
            payload.email = email.trim()
            payload.currentPassword = currentPassword
        }

        try {
            await update.mutateAsync(payload)
            setCurrentPassword("")
            if (emailChanged) {
                router.push(`/auth/verify-email?email=${encodeURIComponent(email.trim())}`)
            }
        } catch {
            // Handled by mutation state
        }
    }

    return (
        <Card className="border-black/10 bg-white/40 backdrop-blur-xl dark:border-white/10 dark:bg-black/40">
            <CardHeader>
                <CardTitle className="font-raleway">{t("detailsTitle")}</CardTitle>
                <CardDescription>{t("detailsDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="profile-name">{t("name")}</FieldLabel>
                            <Input
                                id="profile-name"
                                name="name"
                                autoComplete="name"
                                placeholder={t("namePlaceholder")}
                                value={name}
                                onChange={(e) => {
                                    update.reset()
                                    setErrors((prev) => ({ ...prev, name: "" }))
                                    setName(e.target.value)
                                }}
                                aria-invalid={!!errors.name}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            {errors.name ? (
                                <p className="text-sm text-destructive">{errors.name}</p>
                            ) : null}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="profile-email">{t("email")}</FieldLabel>
                            <Input
                                id="profile-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder={t("emailPlaceholder")}
                                value={email}
                                onChange={(e) => {
                                    update.reset()
                                    setErrors((prev) => ({ ...prev, email: "" }))
                                    setEmail(e.target.value)
                                }}
                                aria-invalid={!!errors.email}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            {errors.email ? (
                                <p className="text-sm text-destructive">{errors.email}</p>
                            ) : null}
                        </Field>

                        {emailChanged ? (
                            <Field>
                                <FieldLabel htmlFor="profile-current-password">
                                    {t("currentPassword")}
                                </FieldLabel>
                                <Input
                                    id="profile-current-password"
                                    name="currentPassword"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder={t("currentPasswordPlaceholder")}
                                    value={currentPassword}
                                    onChange={(e) => {
                                        update.reset()
                                        setErrors((prev) => ({ ...prev, currentPassword: "" }))
                                        setCurrentPassword(e.target.value)
                                    }}
                                    aria-invalid={!!errors.currentPassword}
                                    className="rounded-full border border-black/15 dark:border-white/15"
                                />
                                {errors.currentPassword ? (
                                    <p className="text-sm text-destructive">
                                        {errors.currentPassword}
                                    </p>
                                ) : (
                                    <FieldDescription>{t("currentPasswordHint")}</FieldDescription>
                                )}
                            </Field>
                        ) : null}

                        {update.isError ? (
                            <p role="alert" className="text-sm text-destructive">
                                {getApiErrorMessage(update.error)}
                            </p>
                        ) : null}

                        <Field>
                            <PrimaryButton
                                type="submit"
                                btnText={update.isPending ? t("saving") : t("save")}
                                isDisable={update.isPending || !nameChanged && !emailChanged}
                                className="w-full *:w-full"
                            />
                        </Field>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    )
}
