import { api } from "@/lib/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner";

export interface OrderFormToken {
    id: string;
    token: string;
    createdAt: string;
    expiresAt: string | null;
    revokedAt: string | null;
}

export interface OrderFormCount {
    submissions: number;
    tokens: number;
}

export interface OrderForm {
    id: string;
    businessId: string;
    name: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count: OrderFormCount;
    tokens: OrderFormToken[];
}

type CreateOrderForm = {
    name: string
    description?: string
}

type GenerateTokenResponse = {
    rawToken: string
    tokenId: string
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const formQueryKey = (businessId?: string) => ["order-form", businessId ?? null] as const

// Get All Order Form
export const useGetAllFormList = (businessId?: string) => {
    return useQuery({
        queryKey: formQueryKey(businessId),
        queryFn: async () => {
            const res = await api.get("/order-forms", businessHeader(businessId));
            return res.data as OrderForm[]
        }
    })
}

// Create Order Form
export const useCreateOrderForm = (businessId?: string) => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (data: CreateOrderForm) => {
            const res = await api.post("/order-forms", data, businessHeader(businessId))
            return res.data as OrderForm
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: formQueryKey(businessId) });
            toast.success("Order form created successfully!")
        }
    })
}

// Generate a new shareable link (token)
export const useGenerateFormToken = (businessId?: string) => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (formId: string) => {
            const res = await api.post(
                `/order-forms/${formId}/tokens`,
                undefined,
                businessHeader(businessId)
            )
            return res.data as GenerateTokenResponse
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: formQueryKey(businessId) });
            toast.success("New link generated!")
        }
    })
}

// Enable / disable an order form
export const useUpdateFormStatus = (businessId?: string) => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async ({ formId, isActive }: { formId: string; isActive: boolean }) => {
            const res = await api.patch(
                `/order-forms/${formId}/status`,
                { isActive },
                businessHeader(businessId)
            )
            return res.data as OrderForm
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: formQueryKey(businessId) });
        }
    })
}
