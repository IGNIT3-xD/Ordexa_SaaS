"use client"

import { useTranslations } from "next-intl"
import { MessageCircle, Link2, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useGetAuthUrl } from "@/hooks/useMetaAdapter"

export function SettingsMetaPage({
    businessId,
    canManage,
}: {
    businessId?: string
    canManage: boolean
}) {
    const t = useTranslations("Settings")
    const { refetch, isFetching, isError } = useGetAuthUrl(businessId)

    const handleConnect = async () => {
        const result = await refetch()
        const authUrl = result.data?.authUrl
        if (authUrl) window.location.assign(authUrl)
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="size-4 text-[#1877F2]" />
                    {t("metaTitle")}
                </CardTitle>
                <CardDescription>{t("metaDesc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="flex items-center gap-2 text-sm font-medium">
                                <Link2 className="size-4" />
                                {t("metaPageTitle")}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {t("metaPageDesc")}
                            </p>
                        </div>
                        <Button
                            onClick={handleConnect}
                            disabled={!canManage || isFetching}
                            className="bg-orange-500"
                        >
                            {isFetching ? t("connecting") : t("connectFacebook")}
                        </Button>
                    </div>

                    {!canManage ? (
                        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                            {t("ownerOnly")}
                        </p>
                    ) : null}
                    {isError ? (
                        <p className="mt-3 text-sm text-destructive">{t("metaError")}</p>
                    ) : null}
                </div>

                <Separator />

                <div className="flex items-start gap-3 text-sm text-muted-foreground">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                    <p>{t("metaHelp")}</p>
                </div>
            </CardContent>
        </Card>
    )
}
