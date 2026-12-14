import { api } from "@/lib/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PaginatedResponse } from "@/hooks/useOrderSubmissions"

export type FraudStatus = "SAFE" | "RISKY" | "FAILED"

export interface FraudCheckData {
    totalParcels: number
    cancelledParcels: number
    deliveredParcels: number
    successRate: number
    cancelRate: number
    rawSummary?: unknown
}

export interface FraudCheckResult {
    score: number
    status: FraudStatus
    data: FraudCheckData
    cached?: boolean
}

export interface FraudCheckRecord {
    id: string
    businessId: string
    phone: string
    score: number
    status: FraudStatus
    data: FraudCheckData
    createdAt: string
}

export interface FraudFilters {
    page?: number
    limit?: number
    search?: string
    status?: "SAFE" | "RISKY"
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

export const fraudHistoryKey = (businessId?: string, filters?: FraudFilters) =>
    ["fraud-history", businessId ?? null, filters] as const

export const useFraudCheck = (businessId?: string) => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (phone: string) => {
            const res = await api.post("/fraud/check", { phone }, businessHeader(businessId))
            return res.data as FraudCheckResult
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["fraud-history", businessId ?? null] })
        },
    })
}

export const useFraudHistory = (
    businessId?: string,
    filters?: FraudFilters,
    enabled = true
) =>
    useQuery({
        enabled,
        queryKey: fraudHistoryKey(businessId, filters),
        queryFn: async () => {
            const res = await api.get("/fraud/history", {
                ...businessHeader(businessId),
                params: {
                    page: filters?.page ?? 1,
                    limit: filters?.limit ?? 10,
                    ...(filters?.search ? { search: filters.search } : {}),
                    ...(filters?.status ? { status: filters.status } : {}),
                },
            })
            return res.data as PaginatedResponse<FraudCheckRecord>
        },
    })
