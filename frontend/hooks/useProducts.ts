import { api } from "@/lib/axios"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

// Create Products
export const useCreateProducts = () => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (data: FormData) => {
            const res = await api.post("/products", data, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-products"] });
            toast.success("Product created successfully!")
        }
    })
}