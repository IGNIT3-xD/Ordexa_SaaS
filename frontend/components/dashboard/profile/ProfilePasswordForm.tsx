"use client"

import { useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import PrimaryButton from "@/components/shared/PrimaryButton"
import { useUpdatePassword } from "@/hooks/useAuthMutations"
import { updatePasswordSchema } from "@/schema/auth/profile.schema"
import { useRouter } from "@/i18n/navigation"

export function ProfilePasswordForm() {
    const t = useTranslations("Profile")
    const router = useRouter()
    const update = useUpdatePassword()

    const [currentPassword, setCurrentPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [errors, setErrors] = useState<Record<string, string>>({})

    const getApiErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message
            if (Array.isArray(message)) return message.join(", ")
            if (typeof message === "string") return message
        }
        return t("genericError")
    }

    const resetFeedback = () => {
        update.reset()
        setErrors({})
    }

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const next: Record<string, string> = {}
        const result = updatePasswordSchema.shape.body.safeParse({
            currentPassword,
            newPassword,
        })

        if (!result.success) {
            for (const issue of result.error.issues) {
                const field = issue.path[0] as string
                if (field && !next[field]) next[field] = issue.message
            }
        }

        if (newPassword !== confirmPassword) {
            next.confirmPassword = t("passwordMismatch")
        }

        if (Object.keys(next).length > 0) {
            setErrors(next)
            return
        }

        setErrors({})

        try {
            await update.mutateAsync({ currentPassword, newPassword })
            router.push("/auth/login")
        } catch {
            // Handled by mutation state
        }
    }

    return (
        <Card className="border-black/10 bg-white/40 backdrop-blur-xl dark:border-white/10 dark:bg-black/40">
            <CardHeader>
                <CardTitle className="font-raleway">{t("passwordTitle")}</CardTitle>
                <CardDescription>{t("passwordDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="current-password">
                                {t("currentPassword")}
                            </FieldLabel>
                            <Input
                                id="current-password"
                                name="currentPassword"
                                type="password"
                                autoComplete="current-password"
                                placeholder={t("currentPasswordPlaceholder")}
                                value={currentPassword}
                                onChange={(e) => {
                                    resetFeedback()
                                    setCurrentPassword(e.target.value)
                                }}
                                aria-invalid={!!errors.currentPassword}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            {errors.currentPassword ? (
                                <p className="text-sm text-destructive">
                                    {errors.currentPassword}
                                </p>
                            ) : null}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="new-password">{t("newPassword")}</FieldLabel>
                            <Input
                                id="new-password"
                                name="newPassword"
                                type="password"
                                autoComplete="new-password"
                                placeholder={t("newPasswordPlaceholder")}
                                value={newPassword}
                                onChange={(e) => {
                                    resetFeedback()
                                    setNewPassword(e.target.value)
                                }}
                                aria-invalid={!!errors.newPassword}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            {errors.newPassword ? (
                                <p className="text-sm text-destructive">{errors.newPassword}</p>
                            ) : null}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="confirm-password">
                                {t("confirmPassword")}
                            </FieldLabel>
                            <Input
                                id="confirm-password"
                                name="confirmPassword"
                                type="password"
                                autoComplete="new-password"
                                placeholder={t("confirmPasswordPlaceholder")}
                                value={confirmPassword}
                                onChange={(e) => {
                                    resetFeedback()
                                    setConfirmPassword(e.target.value)
                                }}
                                aria-invalid={!!errors.confirmPassword}
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            {errors.confirmPassword ? (
                                <p className="text-sm text-destructive">
                                    {errors.confirmPassword}
                                </p>
                            ) : null}
                        </Field>

                        {update.isError ? (
                            <p role="alert" className="text-sm text-destructive">
                                {getApiErrorMessage(update.error)}
                            </p>
                        ) : null}

                        <Field>
                            <PrimaryButton
                                type="submit"
                                btnText={update.isPending ? t("updating") : t("updatePassword")}
                                isDisable={update.isPending}
                                className="w-full *:w-full"
                            />
                        </Field>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    )
}
