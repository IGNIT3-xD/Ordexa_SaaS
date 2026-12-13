import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { api } from "@/lib/axios"
import { publicApi } from "@/lib/public-api"
import type {
    Order,
    PaginatedResponse,
} from "@/hooks/useOrderSubmissions"

export type ShipmentStatus =
    | "PENDING"
    | "BOOKED"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "CANCELLED"
    | "FAILED"

export interface ShipmentOrderSummary {
    orderNumber: string
    customerName: string
    customerPhone: string
    totalAmount: string | number
}

export interface Shipment {
    id: string
    businessId: string
    orderId: string
    provider: string
    consignmentId: string | null
    trackingCode: string | null
    trackingToken: string
    status: ShipmentStatus
    createdAt: string
    updatedAt: string
    order: ShipmentOrderSummary
}

export interface ShipmentEvent {
    id: string
    shipmentId: string
    status: string
    description: string | null
    eventTime: string
    dedupeKey?: string | null
}

export interface ShipmentDetail extends Omit<Shipment, "order"> {
    order: Order
    events: ShipmentEvent[]
}

export interface ShipmentFilters {
    status?: ShipmentStatus
    search?: string
    page: number
    limit: number
}

export interface PublicTrackingItem {
    productName: string
    variantName: string
    quantity: number
}

export interface PublicTrackingTimelineItem {
    status: string
    description: string | null
    eventTime: string
}

export interface PublicTracking {
    orderNumber: string
    customerName: string
    deliveryAddress: string
    items: PublicTrackingItem[]
    provider: string
    trackingCode: string | null
    status: ShipmentStatus
    timeline: PublicTrackingTimelineItem[]
}

interface RetryShipmentResponse {
    message: string
    shipment: Shipment
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const shipmentsKey = (businessId?: string, filters?: ShipmentFilters) =>
    [
        "shipments",
        businessId ?? null,
        filters?.status ?? "ALL",
        filters?.search ?? "",
        filters?.page ?? 1,
        filters?.limit ?? 10,
    ] as const

const shipmentDetailKey = (businessId: string | undefined, shipmentId: string) =>
    ["shipment", businessId ?? null, shipmentId] as const

const invalidateShipments = (
    queryClient: QueryClient,
    businessId?: string,
    shipmentId?: string
) => {
    queryClient.invalidateQueries({ queryKey: ["shipments", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["shipment", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["orders", businessId ?? null] })
    queryClient.invalidateQueries({ queryKey: ["analytics", businessId ?? null] })
    if (shipmentId) {
        queryClient.invalidateQueries({
            queryKey: shipmentDetailKey(businessId, shipmentId),
        })
    }
}

export const useShipments = (
    businessId?: string,
    filters?: ShipmentFilters,
    enabled = true
) =>
    useQuery({
        enabled,
        queryKey: shipmentsKey(businessId, filters),
        queryFn: async () => {
            const res = await api.get("/shipments", {
                ...businessHeader(businessId),
                params: {
                    ...(filters?.status ? { status: filters.status } : {}),
                    ...(filters?.search ? { search: filters.search } : {}),
                    page: filters?.page ?? 1,
                    limit: filters?.limit ?? 10,
                },
            })
            return res.data as PaginatedResponse<Shipment>
        },
    })

export const useShipment = (shipmentId: string | null, businessId?: string) =>
    useQuery({
        queryKey: shipmentDetailKey(businessId, shipmentId ?? "none"),
        queryFn: async () => {
            const res = await api.get(
                `/shipments/${shipmentId}`,
                businessHeader(businessId)
            )
            return res.data as ShipmentDetail
        },
        enabled: !!shipmentId,
    })

export const useBookShipment = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Shipments")

    return useMutation({
        mutationFn: async (orderId: string) => {
            const res = await api.post(
                `/shipments/orders/${orderId}`,
                undefined,
                businessHeader(businessId)
            )
            return res.data as Shipment
        },
        onSuccess: (shipment) => {
            invalidateShipments(queryClient, businessId, shipment.id)
            toast.success(t("toastBooked"))
        },
        onError: () => {
            // Refresh booked state (e.g. shipment already existed)
            invalidateShipments(queryClient, businessId)
        },
    })
}

export const useRetryShipment = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Shipments")

    return useMutation({
        mutationFn: async (shipmentId: string) => {
            const res = await api.post(
                `/shipments/${shipmentId}/retry`,
                undefined,
                businessHeader(businessId)
            )
            return res.data as RetryShipmentResponse
        },
        onSuccess: (result) => {
            invalidateShipments(queryClient, businessId, result.shipment.id)
            toast.success(t("toastRetryQueued"))
        },
    })
}

export const usePublicTracking = (token: string) =>
    useQuery({
        queryKey: ["public-tracking", token] as const,
        queryFn: async () => {
            const res = await publicApi.get(`/public/track/${encodeURIComponent(token)}`)
            return res.data as PublicTracking
        },
        enabled: token.trim().length > 0,
        staleTime: 0,
        gcTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
    })
