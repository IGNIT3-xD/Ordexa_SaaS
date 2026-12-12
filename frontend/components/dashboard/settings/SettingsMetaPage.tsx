"use client"

import { useTranslations } from "next-intl"
import { CheckCircle2, Link2, MessageCircle, ShieldCheck, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useGetAuthUrl, useGetMetaStatus } from "@/hooks/useMetaAdapter"

const formatDate = (value: string) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date)
}

export function SettingsMetaPage({
    businessId,
    canManage,
}: {
    businessId?: string
    canManage: boolean
}) {
    const t = useTranslations("Settings")
    const { refetch, isFetching, isError } = useGetAuthUrl(businessId)
    const {
        data: meta,
        isLoading: statusLoading,
        isError: statusError,
    } = useGetMetaStatus(businessId)

    const isConnected = meta?.isConnected ?? false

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
                        {statusLoading ? null : isConnected ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="size-3.5" />
                                {t("connected")}
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                                <XCircle className="size-3.5" />
                                {t("notConnected")}
                            </span>
                        )}
                    </div>

                    <div className="mt-4 border-t border-black/10 pt-4 dark:border-white/10">
                        {statusLoading ? (
                            <p className="text-sm text-muted-foreground">{t("checking")}</p>
                        ) : statusError ? (
                            <p className="text-sm text-destructive">{t("metaStatusLoadError")}</p>
                        ) : isConnected ? (
                            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                <div className="space-y-1">
                                    <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                        {t("metaStatusLabel")}
                                    </dt>
                                    <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                                        {t("connected")}
                                    </dd>
                                </div>
                                {meta?.pageName ? (
                                    <div className="space-y-1">
                                        <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                            {t("metaPageNameLabel")}
                                        </dt>
                                        <dd className="truncate font-medium">{meta.pageName}</dd>
                                    </div>
                                ) : null}
                                {meta?.pageId ? (
                                    <div className="space-y-1">
                                        <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                            {t("metaPageIdLabel")}
                                        </dt>
                                        <dd className="truncate font-medium">{meta.pageId}</dd>
                                    </div>
                                ) : null}
                                {meta?.connectedAt ? (
                                    <div className="space-y-1">
                                        <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                            {t("metaConnectedAtLabel")}
                                        </dt>
                                        <dd className="font-medium">{formatDate(meta.connectedAt)}</dd>
                                    </div>
                                ) : null}
                            </dl>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                {t("metaNotConnectedDesc")}
                            </p>
                        )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Button
                            onClick={handleConnect}
                            disabled={!canManage || isFetching}
                            className="bg-orange-500"
                        >
                            {isFetching
                                ? t("connecting")
                                : isConnected
                                    ? t("reconnect")
                                    : t("connectFacebook")}
                        </Button>
                        {!canManage ? (
                            <p className="text-xs text-amber-600 dark:text-amber-400">
                                {t("ownerOnly")}
                            </p>
                        ) : null}
                        {isError ? (
                            <p className="text-sm text-destructive">{t("metaError")}</p>
                        ) : null}
                    </div>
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
