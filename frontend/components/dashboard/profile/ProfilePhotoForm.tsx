"use client"

import { useEffect, useRef, useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"
import { ImageUp } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field"
import PrimaryButton from "@/components/shared/PrimaryButton"
import { useAuth } from "@/providers/auth-provider"
import { useProfilePic } from "@/hooks/useAuthMutations"

const MAX_SIZE = 5 * 1024 * 1024

export function ProfilePhotoForm() {
    const t = useTranslations("Profile")
    const { user } = useAuth()
    const upload = useProfilePic()

    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!file) {
            setPreview(null)
            return
        }
        const url = URL.createObjectURL(file)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [file])

    const initial =
        user?.name?.trim().charAt(0).toUpperCase() ||
        user?.email.trim().charAt(0).toUpperCase() ||
        "U"

    const getApiErrorMessage = (err: unknown) => {
        if (isAxiosError(err)) {
            const message = err.response?.data?.message
            if (Array.isArray(message)) return message.join(", ")
            if (typeof message === "string") return message
        }
        return t("genericError")
    }

    const onSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        upload.reset()
        setError(null)
        const selected = event.target.files?.[0] ?? null

        if (!selected) {
            setFile(null)
            return
        }
        if (!selected.type.startsWith("image/")) {
            setError(t("photoTypeError"))
            setFile(null)
            return
        }
        if (selected.size > MAX_SIZE) {
            setError(t("photoSizeError"))
            setFile(null)
            return
        }
        setFile(selected)
    }

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!file) {
            setError(t("photoRequired"))
            return
        }

        const formData = new FormData()
        formData.append("profilePic", file)

        try {
            await upload.mutateAsync(formData)
            setFile(null)
            if (inputRef.current) inputRef.current.value = ""
        } catch {
            // Handled by mutation state
        }
    }

    return (
        <Card className="border-black/10 bg-white/40 backdrop-blur-xl dark:border-white/10 dark:bg-black/40">
            <CardHeader>
                <CardTitle className="font-raleway">{t("photoTitle")}</CardTitle>
                <CardDescription>{t("photoDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                            <Avatar className="h-20 w-20 rounded-full ring-2 ring-orange-500/40">
                                {preview || user?.profilePic ? (
                                    <AvatarImage
                                        src={preview ?? user?.profilePic}
                                        alt={user?.name ?? "Profile"}
                                    />
                                ) : null}
                                <AvatarFallback className="rounded-2xl bg-orange-500 text-xl font-semibold text-primary-foreground">
                                    {initial}
                                </AvatarFallback>
                            </Avatar>

                            <div className="w-full flex-1">
                                <label
                                    htmlFor="profile-picture"
                                    className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-black/20 px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-orange-500 hover:text-orange-500 dark:border-white/20"
                                >
                                    <ImageUp className="size-4" />
                                    {file ? file.name : t("choosePhoto")}
                                </label>
                                <input
                                    ref={inputRef}
                                    id="profile-picture"
                                    name="profilePic"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={onSelect}
                                    className="sr-only"
                                />
                            </div>
                        </div>

                        {error ? (
                            <p className="text-sm text-destructive">{error}</p>
                        ) : (
                            <FieldDescription>{t("photoHelp")}</FieldDescription>
                        )}

                        {upload.isError ? (
                            <p role="alert" className="text-sm text-destructive">
                                {getApiErrorMessage(upload.error)}
                            </p>
                        ) : null}

                        <Field>
                            <PrimaryButton
                                type="submit"
                                btnText={upload.isPending ? t("uploading") : t("upload")}
                                isDisable={upload.isPending || !file}
                                className="w-full *:w-full"
                            />
                        </Field>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    )
}
