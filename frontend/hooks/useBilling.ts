import { api } from "@/lib/axios"
import { useMutation, useQuery } from "@tanstack/react-query"

export type SubscriptionPlan = "FREE" | "MONTHLY" | "YEARLY"
export type SubscriptionStatus = "ACTIVE" | "EXPIRED"
export type CheckoutPlan = Exclude<SubscriptionPlan, "FREE">

export interface Subscription {
    plan: SubscriptionPlan
    status: SubscriptionStatus
    currentPeriodStart: string
    currentPeriodEnd: string
    usage: {
        ordersUsed: number
        maxOrders: number | "Unlimited"
        isLimitReached: boolean
    }
    canUpgradeTo: SubscriptionPlan[]
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

export const billingQueryKey = (businessId?: string) =>
    ["billing-subscription", businessId ?? null] as const

export const useSubscription = (businessId?: string) => {
    return useQuery({
        queryKey: billingQueryKey(businessId),
        queryFn: async () => {
            const res = await api.get("/billing", businessHeader(businessId))
            return res.data as Subscription
        },
    })
}

export const useCheckout = (businessId?: string) => {
    return useMutation({
        mutationFn: async (plan: CheckoutPlan) => {
            const res = await api.post(
                "/billing/checkout",
                { plan },
                businessHeader(businessId)
            )
            return res.data as { gatewayUrl: string }
        },
    })
}
