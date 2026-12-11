import { api } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

type CourierData = {
    provider: string,
    apiKey: string,
    secretKey: string
}

// Connect Steadfast Courier
export const useConnectSteadfast = () => {
    return useMutation({
        mutationFn: async (data: CourierData) => {
            const res = await api.post("/couriers", data)
        },
        onSuccess: async () => {
            toast.success("Steadfast courier connected successfully!")
        }
    })
}