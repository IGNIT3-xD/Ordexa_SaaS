import { api } from "@/lib/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner";

export type SubscriptionPlan = "MONTHLY" | "YEARLY" | "FREE";
export type SubscriptionStatus = "ACTIVE" | "EXPIRED";

export interface SubscriptionUsage {
    ordersUsed: number;
    maxOrders: number;
    isLimitReached: boolean;
}

export interface SubscriptionResponse {
    plan: SubscriptionPlan;
    status: SubscriptionStatus;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    usage: SubscriptionUsage;
    canUpgradeTo: SubscriptionPlan[];
}

// Current Subscription Hook
export const useGetCurrentSubscription = () => {
    return useQuery({
        queryKey: ["my-subscription"],
        queryFn: async () => {
            const res = await api.get("/billing");
            return res.data as SubscriptionResponse
        }
    })
}

// Create Checkout Hook
export const useCheckout = () => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (data: SubscriptionPlan) => {
            const res = await api.post("/billing/checkout", data)
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-subscription"] });
            toast.success("Payment made successfully!")
        }
    })
}