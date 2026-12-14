"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Loader2, Search, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
    FraudBreakdown,
    FraudScoreRing,
    FraudStatusBadge,
    FraudSummaryStats,
} from "@/components/fraud-checker/fraud-shared"
import { useFraudCheck, type FraudCheckResult } from "@/hooks/useFraud"
import { getApiErrorMessage } from "@/lib/api-error"

const PHONE_REGEX = /^01[3-9]\d{8}$/

export function FraudCheckPanel({ businessId }: { businessId: string }) {
    const t = useTranslations("Fraud")
    const check = useFraudCheck(businessId)

    const [phone, setPhone] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [result, setResult] = useState<FraudCheckResult | null>(null)
    const [checkedPhone, setCheckedPhone] = useState("")

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault()
        const trimmed = phone.trim()

        if (!PHONE_REGEX.test(trimmed)) {
            setError(t("invalidPhone"))
            return
        }

        setError(null)
        try {
            const data = await check.mutateAsync(trimmed)
            setResult(data)
            setCheckedPhone(trimmed)
        } catch (caught) {
            setError(getApiErrorMessage(caught, t("checkError")))
            toast.error(getApiErrorMessage(caught, t("checkError")))
        }
    }

    const statusMessage = result
        ? result.data.totalParcels === 0
            ? t("noParcelHistory")
            : result.status === "RISKY"
              ? t("riskyMessage")
              : result.status === "SAFE"
                ? t("safeMessage")
                : t("failedMessage")
        : ""

    return (
        <Card className="rounded-2xl">
            <CardHeader className="space-y-1">
                <CardTitle className="flex items-center gap-2 font-raleway text-lg">
                    <ShieldCheck className="size-5 text-orange-500" />
                    {t("checkTitle")}
                </CardTitle>
                <p className="text-sm text-muted-foreground">{t("checkDesc")}</p>
            </CardHeader>
            <CardContent className="space-y-5">
                <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1 space-y-1.5">
                        <label htmlFor="fraud-phone" className="sr-only">
                            {t("phoneLabel")}
                        </label>
                        <Input
                            id="fraud-phone"
                            inputMode="numeric"
                            autoComplete="tel"
                            maxLength={11}
                            value={phone}
                            onChange={(event) => {
                                const digits = event.target.value.replace(/\D/g, "").slice(0, 11)
                                setPhone(digits)
                                if (error) setError(null)
                            }}
                            placeholder={t("phonePlaceholder")}
                            aria-invalid={!!error}
                            aria-describedby={error ? "fraud-phone-error" : undefined}
                            className="h-10 rounded-full border border-black/15 px-4 tracking-wide dark:border-white/15"
                        />
                        {error ? (
                            <p id="fraud-phone-error" className="px-1 text-xs text-destructive">
                                {error}
                            </p>
                        ) : null}
                    </div>
                    <Button
                        type="submit"
                        disabled={check.isPending}
                        className="h-10 rounded-full bg-orange-500 px-5"
                    >
                        {check.isPending ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <Search className="size-4" />
                        )}
                        {check.isPending ? t("checking") : t("check")}
                    </Button>
                </form>

                {result ? (
                    <div className="space-y-4 rounded-2xl border border-black/10 bg-background/40 p-4 dark:border-white/10">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    {t("resultTitle")}
                                </p>
                                <p className="text-sm font-medium tracking-wide">
                                    {t("checkedNumber", { phone: checkedPhone })}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {result.cached ? (
                                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                        {t("cached")}
                                    </span>
                                ) : null}
                                <FraudStatusBadge status={result.status} />
                            </div>
                        </div>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                            <FraudScoreRing score={result.score} status={result.status} />
                            <div className="min-w-0 space-y-1">
                                <p className="font-raleway text-lg font-semibold">
                                    {result.status === "RISKY"
                                        ? t("riskyTitle")
                                        : result.status === "SAFE"
                                          ? t("safeTitle")
                                          : t("failedTitle")}
                                </p>
                                <p className="text-sm text-muted-foreground">{statusMessage}</p>
                            </div>
                        </div>

                        <FraudSummaryStats data={result.data} />
                        <FraudBreakdown raw={result.data.rawSummary} />
                    </div>
                ) : null}
            </CardContent>
        </Card>
    )
}
