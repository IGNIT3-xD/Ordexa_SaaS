import { api } from "@/lib/axios"
import { useQuery } from "@tanstack/react-query"

type AuthResponse = {
    authUrl: string
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

// Get Facebook Auth URL (fetch on demand to avoid generating unused OAuth states)
export const useGetAuthUrl = (businessId?: string) => {
    return useQuery({
        queryKey: ["meta-auth-url", businessId ?? null],
        queryFn: async () => {
            const res = await api.get("/integrations/meta/connect", businessHeader(businessId));
            return res.data as AuthResponse
        },
        enabled: false,
        staleTime: 0,
        gcTime: 0,
    })
}

export interface MetaStatusResponse {
    isConnected: boolean;
    pageId?: string;
    pageName?: string;
    connectedAt?: string;
}

export const useGetMetaStatus = (businessId?: string) => {
    return useQuery({
        queryKey: ["meta-status", businessId ?? null],
        queryFn: async () => {
            const res = await api.get("/integrations/meta/status", businessHeader(businessId));
            return res.data as MetaStatusResponse;
        },
    });
};