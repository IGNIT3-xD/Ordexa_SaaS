"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Link } from "@/i18n/navigation"
import { getLastBusinessId } from "@/lib/last-business"

const STATUS_KEYS: Record<string, string> = {
    success: "metaStatusSuccess",
    denied: "metaStatusDenied",
    failed: "metaStatusFailed",
    no_pages: "metaStatusNoPages",
    invalid_state: "metaStatusInvalidState",
    error: "metaStatusError",
}

export default function IntegrationsResultPage() {
    const t = useTranslations("Settings")
    const [status, setStatus] = useState<string | null>(null)
    const [businessId, setBusinessId] = useState<string | null>(null)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        setStatus(params.get("status"))
        setBusinessId(getLastBusinessId())
    }, [])

    const success = status === "success"
    const messageKey = status ? STATUS_KEYS[status] : undefined
    const href = businessId
        ? `/dashboard/${businessId}/settings`
        : "/dashboard/businesses"

    return (
        <div className="flex flex-1 items-center justify-center py-16">
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        {status === null ? (
                            <Loader2 className="size-5 animate-spin text-orange-500" />
                        ) : success ? (
                            <CheckCircle2 className="size-5 text-emerald-500" />
                        ) : (
                            <AlertTriangle className="size-5 text-amber-500" />
                        )}
                        {t("metaStatusTitle")}
                    </CardTitle>
                    <CardDescription>
                        {messageKey ? t(messageKey) : null}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button
                        asChild
                        className="bg-orange-500"
                    >
                        <Link href={href}>{t("backToSettings")}</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
