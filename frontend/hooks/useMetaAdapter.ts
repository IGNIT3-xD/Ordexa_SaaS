import { api } from "@/lib/axios"
import { useQuery } from "@tanstack/react-query"

type AuthResponse = {
    authUrl: string
}

// Get Facebook Auth URL
export const useGetAuthUrl = () => {
    return useQuery({
        queryKey: ["my-social"],
        queryFn: async () => {
            const res = await api.get("/integrations/meta/connect");
            return res.data as AuthResponse
        }
    })
}