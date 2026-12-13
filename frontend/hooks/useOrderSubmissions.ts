import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { api } from "@/lib/axios"

export type OrderSubmissionStatus = "PENDING" | "CONVERTED" | "REJECTED"
export type OrderStatus = "PENDING_CONFIRMATION" | "CONFIRM" | "CANCELLED" | "REJECTED"

export interface SubmissionItemInput {
    variantId: string
    quantity: number
}

export interface OrderSubmission {
    id: string
    businessId: string
    formId: string
    formTokenId: string
    customerName: string
    customerPhone: string
    deliveryAddress: string
    items: SubmissionItemInput[]
    status: OrderSubmissionStatus
    rejectionReason: string | null
    customerPsid: string | null
    createdAt: string
}

export interface HydratedSubmissionItem extends SubmissionItemInput {
    productName: string
    variantName: string
    currentPrice: string | number
    currentStock: number
    isAvailable: boolean
}

export interface OrderItem {
    id: string
    orderId: string
    variantId: string
    productName: string
    variantName: string
    unitPrice: string | number
    quantity: number
    lineTotal: string | number
}

export interface Order {
    id: string
    businessId: string
    submissionId: string
    orderNumber: string
    customerName: string
    customerPhone: string
    deliveryAddress: string
    totalAmount: string | number
    status: OrderStatus
    invoiceToken: string | null
    invoiceUrl: string | null
    createdAt: string
    updatedAt: string
    items: OrderItem[]
}

export interface OrderSummary {
    id: string
    businessId: string
    submissionId: string
    orderNumber: string
    customerName: string
    customerPhone: string
    deliveryAddress: string
    totalAmount: string | number
    status: OrderStatus
    invoiceToken: string | null
    invoiceUrl: string | null
    createdAt: string
    updatedAt: string
}

export interface OrderSubmissionDetail extends OrderSubmission {
    order: OrderSummary | null
    hydratedItems: HydratedSubmissionItem[]
}

export interface PaginationMeta {
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface PaginatedResponse<T> {
    data: T[]
    meta: PaginationMeta
}

export interface SubmissionFilters {
    status?: OrderSubmissionStatus
    page: number
    limit: number
}

export interface OrderFilters {
    status?: OrderStatus
    search?: string
    page: number
    limit: number
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const submissionsKey = (businessId?: string, filters?: SubmissionFilters) =>
    [
        "submissions",
        businessId ?? null,
        filters?.status ?? "ALL",
        filters?.page ?? 1,
        filters?.limit ?? 10,
    ] as const

const submissionDetailKey = (businessId: string | undefined, submissionId: string) =>
    ["submission", businessId ?? null, submissionId] as const

const ordersKey = (businessId?: string, filters?: OrderFilters) =>
    [
        "orders",
        businessId ?? null,
        filters?.status ?? "ALL",
        filters?.search ?? "",
        filters?.page ?? 1,
        filters?.limit ?? 10,
    ] as const

const invalidateSubmissions = (
    queryClient: QueryClient,
    businessId?: string,
    submissionId?: string
) => {
    queryClient.invalidateQueries({ queryKey: ["submissions", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["submission", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["orders", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["analytics", businessId ?? null] })
    if (submissionId) {
        queryClient.invalidateQueries({
            queryKey: submissionDetailKey(businessId, submissionId),
        })
    }
}

const invalidateOrders = (queryClient: QueryClient, businessId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["orders", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["submissions", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["submission", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["products", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["product", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["analytics", businessId ?? null] })
}

export const useSubmissions = (
    businessId?: string,
    filters?: SubmissionFilters,
    enabled = true
) =>
    useQuery({
        enabled,
        queryKey: submissionsKey(businessId, filters),
        queryFn: async () => {
            const res = await api.get("/submissions", {
                ...businessHeader(businessId),
                params: {
                    ...(filters?.status ? { status: filters.status } : {}),
                    page: filters?.page ?? 1,
                    limit: filters?.limit ?? 10,
                },
            })
            return res.data as PaginatedResponse<OrderSubmission>
        },
    })

export const useSubmission = (submissionId: string | null, businessId?: string) =>
    useQuery({
        queryKey: submissionDetailKey(businessId, submissionId ?? "none"),
        queryFn: async () => {
            const res = await api.get(
                `/submissions/${submissionId}`,
                businessHeader(businessId)
            )
            return res.data as OrderSubmissionDetail
        },
        enabled: !!submissionId,
    })

export const useOrders = (businessId?: string, filters?: OrderFilters, enabled = true) =>
    useQuery({
        enabled,
        queryKey: ordersKey(businessId, filters),
        queryFn: async () => {
            const res = await api.get("/orders", {
                ...businessHeader(businessId),
                params: {
                    ...(filters?.status ? { status: filters.status } : {}),
                    ...(filters?.search ? { search: filters.search } : {}),
                    page: filters?.page ?? 1,
                    limit: filters?.limit ?? 10,
                },
            })
            return res.data as PaginatedResponse<Order>
        },
    })

export const useConvertSubmission = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Orders")

    return useMutation({
        mutationFn: async (submissionId: string) => {
            const res = await api.post(
                `/submissions/${submissionId}/convert`,
                undefined,
                businessHeader(businessId)
            )
            return res.data as Order
        },
        onSuccess: (_data, submissionId) => {
            invalidateSubmissions(queryClient, businessId, submissionId)
            toast.success(t("toastConverted"))
        },
    })
}

export const useUpdateSubmissionStatus = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Orders")

    return useMutation({
        mutationFn: async ({
            submissionId,
            status,
            rejectionReason,
        }: {
            submissionId: string
            status: "PENDING" | "REJECTED"
            rejectionReason?: string
        }) => {
            const res = await api.patch(
                `/submissions/${submissionId}/status`,
                {
                    status,
                    ...(status === "REJECTED" && rejectionReason
                        ? { rejectionReason }
                        : {}),
                },
                businessHeader(businessId)
            )
            return res.data as OrderSubmission
        },
        onSuccess: (submission) => {
            invalidateSubmissions(queryClient, businessId, submission.id)
            toast.success(
                submission.status === "REJECTED" ? t("toastRejected") : t("toastPending")
            )
        },
    })
}

export const useUpdateOrderStatus = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Orders")

    return useMutation({
        mutationFn: async ({
            orderId,
            status,
        }: {
            orderId: string
            status: "CONFIRM" | "CANCELLED"
        }) => {
            const res = await api.patch(
                `/orders/${orderId}/status`,
                { status },
                businessHeader(businessId)
            )
            return res.data as Order
        },
        onSuccess: (order) => {
            invalidateOrders(queryClient, businessId)
            toast.success(
                order.status === "CONFIRM" ? t("toastOrderConfirmed") : t("toastOrderCancelled")
            )
        },
    })
}
