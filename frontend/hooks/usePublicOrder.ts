import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { publicApi } from "@/lib/public-api"

export interface PublicProductImage {
    url: string
}

export interface PublicProductVariant {
    id: string
    size: string | null
    color: string | null
    price: string | number
    // Used only for availability / quantity caps. Never render exact stock publicly.
    stock: number
}

export interface PublicProduct {
    id: string
    name: string
    description: string | null
    images: PublicProductImage[]
    variants: PublicProductVariant[]
}

export interface PublicFormData {
    businessName: string
    formName: string
    formDescription: string | null
    products: PublicProduct[]
}

export interface PublicOrderItemInput {
    variantId: string
    quantity: number
}

export interface PublicOrderInput {
    customerName: string
    customerPhone: string
    deliveryAddress: string
    psid?: string
    items: PublicOrderItemInput[]
}

export interface PublicOrderResponse {
    message: string
    submissionId: string
}

const publicFormQueryKey = (token: string) => ["public-form", token] as const

export const usePublicForm = (token: string) =>
    useQuery({
        queryKey: publicFormQueryKey(token),
        queryFn: async () => {
            const res = await publicApi.get(`/public/orders/${encodeURIComponent(token)}`)
            return res.data as PublicFormData
        },
        enabled: token.trim().length > 0,
        staleTime: 0,
        gcTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
    })

export const useSubmitPublicOrder = (token: string) => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (data: PublicOrderInput) => {
            const res = await publicApi.post(
                `/public/orders/${encodeURIComponent(token)}/submit`,
                data
            )
            return res.data as PublicOrderResponse
        },
        retry: false,
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: publicFormQueryKey(token) })
        },
    })
}
