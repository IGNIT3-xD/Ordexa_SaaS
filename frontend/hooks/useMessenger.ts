import { api } from "@/lib/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export interface MessengerContact {
    id: string
    psid: string
    name: string | null
    lastMessage: string | null
    lastMessageAt: string
}

export interface SendOrderLinkInput {
    formId: string
    psid: string
    locale: string
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const contactsQueryKey = (businessId?: string) =>
    ["messenger-contacts", businessId ?? null] as const

export const useMessengerContacts = (businessId?: string, enabled = true) =>
    useQuery({
        queryKey: contactsQueryKey(businessId),
        queryFn: async () => {
            const res = await api.get("/integrations/meta/contacts", businessHeader(businessId))
            return (res.data?.data ?? []) as MessengerContact[]
        },
        enabled: !!businessId && enabled,
        staleTime: 0,
        retry: false,
    })

export const useSendOrderLink = (businessId?: string) => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ formId, psid, locale }: SendOrderLinkInput) => {
            const res = await api.post(
                `/integrations/meta/order-forms/${encodeURIComponent(formId)}/send-link`,
                { psid, locale },
                businessHeader(businessId)
            )
            return res.data as { message: string }
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["order-form", businessId ?? null] })
        },
    })
}
