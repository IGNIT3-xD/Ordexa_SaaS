import { api } from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface CourierConnection {
    id: string;
    provider: string;
    isActive: boolean;
    createdAt: string;
}

export type CourierData = {
    provider: string,
    apiKey: string,
    secretKey: string
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const courierQueryKey = (businessId?: string) => ["couriers", businessId ?? null] as const

// Get connected couriers
export const useGetConnections = (businessId?: string) => {
    return useQuery({
        queryKey: courierQueryKey(businessId),
        queryFn: async () => {
            const res = await api.get("/couriers", businessHeader(businessId))
            return res.data as CourierConnection[]
        }
    })
}

// Connect Steadfast Courier
export const useConnectSteadfast = (businessId?: string) => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (data: CourierData) => {
            const res = await api.post("/couriers", data, businessHeader(businessId))
            return res.data as { message: string; provider: string }
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: courierQueryKey(businessId) });
            toast.success("Steadfast courier connected successfully!")
        }
    })
}
