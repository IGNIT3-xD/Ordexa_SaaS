"use client"

import { useState } from "react"
import { isAxiosError } from "axios"
import { useTranslations } from "next-intl"
import { CheckCircle2, Package, Truck } from "lucide-react"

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
import { Separator } from "@/components/ui/separator"
import { useConnectSteadfast, useGetConnections } from "@/hooks/useSteadfastCourier"
import { connectCourierSchema } from "@/schema/courier/courier.schema"

export function SettingsCourier({
    businessId,
    canManage,
}: {
    businessId?: string
    canManage: boolean
}) {
    const t = useTranslations("Settings")
    const { data: connections, isLoading } = useGetConnections(businessId)
    const connect = useConnectSteadfast(businessId)

    const [apiKey, setApiKey] = useState("")
    const [secretKey, setSecretKey] = useState("")
    const [error, setError] = useState<string | null>(null)

    const steadfast = connections?.find((connection) => connection.provider === "STEADFAST")

    const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        const result = connectCourierSchema.shape.body.safeParse({
            provider: "STEADFAST",
            apiKey: apiKey.trim(),
            secretKey: secretKey.trim(),
        })

        if (!result.success) {
            setError(result.error.issues[0]?.message ?? t("invalidInput"))
            return
        }

        try {
            await connect.mutateAsync(result.data)
            setApiKey("")
            setSecretKey("")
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
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Truck className="size-4 text-orange-500" />
                    {t("courierTitle")}
                </CardTitle>
                <CardDescription>{t("courierDesc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="grid size-10 place-items-center rounded-xl bg-orange-500/10 text-orange-500">
                                <Package className="size-5" />
                            </div>
                            <div>
                                <p className="font-medium">Steadfast</p>
                                <p className="text-xs text-muted-foreground">
                                    {steadfast?.isActive
                                        ? t("connected")
                                        : isLoading
                                            ? t("checking")
                                            : t("notConnected")}
                                </p>
                            </div>
                        </div>
                        {steadfast?.isActive ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="size-3.5" />
                                {t("active")}
                            </span>
                        ) : null}
                    </div>
                </div>

                <Separator />

                <form onSubmit={onSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="steadfast-api-key">{t("apiKey")}</FieldLabel>
                            <Input
                                id="steadfast-api-key"
                                value={apiKey}
                                onChange={(event) => setApiKey(event.target.value)}
                                placeholder={t("apiKeyPlaceholder")}
                                disabled={!canManage}
                                autoComplete="off"
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="steadfast-secret-key">{t("secretKey")}</FieldLabel>
                            <Input
                                id="steadfast-secret-key"
                                value={secretKey}
                                onChange={(event) => setSecretKey(event.target.value)}
                                placeholder={t("secretKeyPlaceholder")}
                                type="password"
                                disabled={!canManage}
                                autoComplete="new-password"
                                className="rounded-full border border-black/15 dark:border-white/15"
                            />
                            <FieldDescription>{t("courierHelp")}</FieldDescription>
                        </Field>

                        {error ? (
                            <p role="alert" className="text-sm text-destructive">
                                {error}
                            </p>
                        ) : null}

                        {!canManage ? (
                            <p className="text-xs text-amber-600 dark:text-amber-400">
                                {t("ownerOnly")}
                            </p>
                        ) : null}

                        <Button
                            type="submit"
                            disabled={!canManage || connect.isPending}
                            className="w-fit bg-orange-500"
                        >
                            {connect.isPending
                                ? t("connecting")
                                : steadfast?.isActive
                                    ? t("reconnect")
                                    : t("connect")}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    )
}
