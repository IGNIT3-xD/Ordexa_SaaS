"use client"

import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@/i18n/navigation"
import { CreditCard, Loader2, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PricingCard, useIsDark } from "@/components/pricing/PricingCard"
import type { PricingCardAction, PricingCardPlan } from "@/components/pricing/PricingCard"
import { formatDate } from "@/components/dashboard/orders/orders-shared"
import { useCurrentBusiness } from "@/hooks/useBusinessMutations"
import {
    billingQueryKey,
    useCheckout,
    useSubscription,
    type CheckoutPlan,
    type Subscription,
    type SubscriptionPlan,
} from "@/hooks/useBilling"
import { getApiErrorMessage } from "@/lib/api-error"
import { cn } from "@/lib/utils"

const planTone: Record<SubscriptionPlan, string> = {
    FREE: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
    MONTHLY: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    YEARLY: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
}

const statusTone: Record<string, string> = {
    ACTIVE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    EXPIRED: "bg-red-500/10 text-red-600 dark:text-red-400",
}

const planColors: Record<SubscriptionPlan, { colors: string[]; glowColor: string }> = {
    FREE: { colors: ["#3f3f46", "#52525b", "#71717a"], glowColor: "#71717a" },
    MONTHLY: { colors: ["#FF6900", "#f97316", "#fb923c"], glowColor: "#f97316" },
    YEARLY: { colors: ["#312e81", "#4338ca", "#6366f1"], glowColor: "#6366f1" },
}

export default function BillingPageClient({ initialStatus }: { initialStatus?: string }) {
    const t = useTranslations("Billing")
    const p = useTranslations("Pricing")
    const params = useParams()
    const businessId = params.businessId as string
    const router = useRouter()
    const qc = useQueryClient()
    const isDark = useIsDark()

    const { data: business } = useCurrentBusiness(businessId)
    const isOwner = business?.role === "OWNER"

    const { data: subscription, isLoading, isError } = useSubscription(businessId)
    const checkout = useCheckout(businessId)
    const [pendingPlan, setPendingPlan] = useState<CheckoutPlan | null>(null)

    const statusHandled = useRef(false)
    useEffect(() => {
        if (!initialStatus || statusHandled.current) return
        statusHandled.current = true

        if (initialStatus === "success") {
            toast.success(t("paymentSuccess"))
            qc.invalidateQueries({ queryKey: billingQueryKey(businessId) })
        } else if (initialStatus === "cancelled") {
            toast.info(t("paymentCancelled"))
        } else if (initialStatus === "failed") {
            toast.error(t("paymentFailed"))
        }

        router.replace(`/dashboard/${businessId}/billing`)
    }, [initialStatus, businessId, qc, router, t])

    const handleCheckout = async (plan: CheckoutPlan) => {
        setPendingPlan(plan)
        try {
            const { gatewayUrl } = await checkout.mutateAsync(plan)
            window.location.assign(gatewayUrl)
        } catch (error) {
            toast.error(getApiErrorMessage(error, t("somethingWentWrong")))
            setPendingPlan(null)
        }
    }

    const planName = (plan: SubscriptionPlan) =>
        plan === "FREE" ? p("free.name") : plan === "MONTHLY" ? p("monthlyPlan.name") : p("yearlyPlan.name")

    const planTranslations = {
        FREE: {
            name: p("free.name"),
            price: p("free.price"),
            period: p("free.period"),
            description: p("free.description"),
            features: p.raw("free.features") as string[],
            popular: false,
            showSave: false,
        },
        MONTHLY: {
            name: p("monthlyPlan.name"),
            price: p("monthlyPlan.price"),
            period: p("monthlyPlan.period"),
            description: p("monthlyPlan.description"),
            features: p.raw("monthlyPlan.features") as string[],
            popular: true,
            showSave: false,
        },
        YEARLY: {
            name: p("yearlyPlan.name"),
            price: p("yearlyPlan.price"),
            period: p("yearlyPlan.period"),
            description: p("yearlyPlan.description"),
            features: p.raw("yearlyPlan.features") as string[],
            popular: false,
            showSave: true,
        },
    }

    const buildAction = (plan: SubscriptionPlan): PricingCardAction => {
        if (!subscription) {
            return { label: t("unavailable"), variant: "secondary", disabled: true }
        }
        if (subscription.plan === plan) {
            return { label: t("currentPlan"), variant: "secondary", disabled: true }
        }
        if (!isOwner) {
            return { label: t("ownerOnly"), variant: "secondary", disabled: true }
        }
        if (plan === "FREE" || !subscription.canUpgradeTo.includes(plan)) {
            return { label: t("unavailable"), variant: "secondary", disabled: true }
        }

        const isPending = pendingPlan === plan
        return {
            label: isPending
                ? t("redirecting")
                : plan === "MONTHLY"
                  ? p("monthlyPlan.cta")
                  : p("yearlyPlan.cta"),
            variant: planTranslations[plan].popular ? "primary" : "secondary",
            disabled: checkout.isPending,
            onClick: () => handleCheckout(plan),
        }
    }

    const canUpgrade = (subscription?.canUpgradeTo.length ?? 0) > 0

    return (
        <div className="space-y-10 pb-12">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                    {t("subtitle")}
                </p>
            </header>

            <CurrentSubscription
                subscription={subscription}
                isLoading={isLoading}
                isError={isError}
                planName={planName}
            />

            <section className="space-y-6">
                <div className="space-y-1">
                    <h2 className="font-raleway text-xl font-semibold">{t("plansTitle")}</h2>
                    <p className="text-sm text-muted-foreground">{t("plansDesc")}</p>
                    {!isOwner ? (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                            {t("ownerNote")}
                        </p>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-stretch justify-center gap-6">
                    {(["FREE", "MONTHLY", "YEARLY"] as SubscriptionPlan[]).map((plan, index) => {
                        const copy = planTranslations[plan]
                        const planData: PricingCardPlan = {
                            id: plan,
                            ...copy,
                            colors: planColors[plan].colors,
                            glowColor: isDark && plan === "FREE" ? "#a1a1aa" : planColors[plan].glowColor,
                        }

                        return (
                            <PricingCard
                                key={plan}
                                plan={planData}
                                isDark={isDark}
                                index={index}
                                popularLabel={p("popular")}
                                saveLabel={p("save")}
                                action={buildAction(plan)}
                            />
                        )
                    })}
                </div>

                {isOwner && !isLoading && canUpgrade && checkout.isPending ? (
                    <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        {t("redirecting")}
                    </p>
                ) : null}
            </section>
        </div>
    )
}

function CurrentSubscription({
    subscription,
    isLoading,
    isError,
    planName,
}: {
    subscription?: Subscription
    isLoading: boolean
    isError: boolean
    planName: (plan: SubscriptionPlan) => string
}) {
    const t = useTranslations("Billing")

    if (isLoading) {
        return <Skeleton className="h-52 w-full rounded-2xl" />
    }

    if (isError || !subscription) {
        return (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                {t("loadError")}
            </div>
        )
    }

    const { usage } = subscription
    const isUnlimited = usage.maxOrders === "Unlimited"
    const maxOrders = isUnlimited ? 0 : Number(usage.maxOrders)
    const percent = isUnlimited || maxOrders <= 0
        ? 0
        : Math.min(100, Math.round((usage.ordersUsed / maxOrders) * 100))

    return (
        <Card className="rounded-2xl">
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 font-raleway text-lg">
                        <CreditCard className="size-5 text-orange-500" />
                        {t("currentTitle")}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">{t("currentDesc")}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className={cn(
                            "inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold",
                            planTone[subscription.plan]
                        )}
                    >
                        {planName(subscription.plan)}
                    </span>
                    <span
                        className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                            statusTone[subscription.status] ?? "bg-muted text-muted-foreground"
                        )}
                    >
                        {subscription.status === "ACTIVE" ? t("statusActive") : t("statusExpired")}
                    </span>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {subscription.status === "EXPIRED" ? (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                        <span>{t("expiredWarning")}</span>
                    </div>
                ) : null}

                <dl className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {t("periodStart")}
                        </dt>
                        <dd className="text-sm font-medium">
                            {formatDate(subscription.currentPeriodStart)}
                        </dd>
                    </div>
                    <div className="space-y-1">
                        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {t("periodEnd")}
                        </dt>
                        <dd className="text-sm font-medium">
                            {formatDate(subscription.currentPeriodEnd)}
                        </dd>
                    </div>
                    <div className="space-y-1">
                        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {t("ordersThisPeriod")}
                        </dt>
                        <dd className="text-sm font-medium">
                            {isUnlimited
                                ? t("usageUnlimited", { used: usage.ordersUsed })
                                : t("usageLabel", { used: usage.ordersUsed, max: maxOrders })}
                        </dd>
                    </div>
                </dl>

                <div className="space-y-2">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all",
                                usage.isLimitReached ? "bg-red-500" : "bg-orange-500"
                            )}
                            style={{ width: isUnlimited ? "100%" : `${percent}%` }}
                        />
                    </div>
                    {usage.isLimitReached ? (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                            {t("limitReachedDesc")}
                        </p>
                    ) : null}
                </div>
            </CardContent>
        </Card>
    )
}
