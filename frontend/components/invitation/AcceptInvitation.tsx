"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"
import { CheckCircle2, Loader2, Mail, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Link, useRouter } from "@/i18n/navigation"
import { useAcceptInvitaion } from "@/hooks/useBusinessMutations"
import { useAuth } from "@/providers/auth-provider"

export function AcceptInvitation() {
    const t = useTranslations("AcceptInvitation")
    const searchParams = useSearchParams()
    const router = useRouter()
    const token = searchParams.get("token")
    const { user, isLoading, isAuthenticated } = useAuth()
    const accept = useAcceptInvitaion()
    const [accepted, setAccepted] = useState(false)

    const acceptPath = token
        ? `/accept-invite?token=${encodeURIComponent(token)}`
        : "/"
    const loginHref = `/auth/login?next=${encodeURIComponent(acceptPath)}`
    const registerHref = `/auth/register?next=${encodeURIComponent(acceptPath)}`

    const getErrorMessage = (error: unknown) => {
        if (isAxiosError(error)) {
            const message = error.response?.data?.message
            if (Array.isArray(message)) return message.join(", ")
            if (typeof message === "string") return message
        }
        return t("errorFallback")
    }

    const handleAccept = async () => {
        if (!token) return

        try {
            await accept.mutateAsync(token)
            setAccepted(true)
        } catch {
            // surfaced by accept.error
        }
    }

    return (
        <Card className="w-full overflow-hidden">
            <CardHeader className="text-center">
                <div className="mx-auto mb-2 grid size-12 place-items-center rounded-full bg-orange-500/10 text-orange-500">
                    <Mail className="size-6" />
                </div>
                <CardTitle className="text-xl">
                    {accepted
                        ? t("acceptedTitle")
                        : !token
                            ? t("invalidTitle")
                            : isAuthenticated
                                ? t("title")
                                : t("signInTitle")}
                </CardTitle>
                <CardDescription>
                    {accepted
                        ? t("acceptedDesc")
                        : !token
                            ? t("invalidDesc")
                            : isAuthenticated
                                ? t("desc")
                                : t("signInDesc")}
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {isLoading ? (
                    <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        {t("loading")}
                    </div>
                ) : accepted ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-4" />
                            {t("acceptedDesc")}
                        </div>
                        <Button
                            className="w-full bg-orange-500"
                            onClick={() => router.push("/dashboard")}
                        >
                            {t("goToDashboard")}
                        </Button>
                    </div>
                ) : !token ? (
                    <Button asChild className="w-full bg-orange-500">
                        <Link href="/dashboard/businesses">{t("goToDashboard")}</Link>
                    </Button>
                ) : !isAuthenticated ? (
                    <div className="space-y-3">
                        <Button asChild className="w-full bg-orange-500">
                            <Link href={loginHref}>{t("signIn")}</Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full">
                            <Link href={registerHref}>
                                <UserPlus className="size-4" />
                                {t("register")}
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <p className="text-center text-sm text-muted-foreground">
                            {t("signedInAs", { email: user?.email ?? "" })}
                        </p>
                        <Button
                            className="w-full bg-orange-500"
                            onClick={handleAccept}
                            disabled={accept.isPending}
                        >
                            {accept.isPending ? t("accepting") : t("accept")}
                        </Button>
                        <p className="text-center text-xs text-muted-foreground">
                            {t("emailNotice")}
                        </p>
                        {accept.isError ? (
                            <p role="alert" className="text-center text-sm text-destructive">
                                {getErrorMessage(accept.error)}
                            </p>
                        ) : null}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
