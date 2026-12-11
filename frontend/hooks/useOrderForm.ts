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

// Get All Order Form
export const useGetAllFormList = () => {
    return useQuery({
        queryKey: ["order-form"],
        queryFn: async () => {
            const res = await api.get("/order-forms");
            return res.data as OrderForm[]
        }
    })
}

// Create Order Form
export const useCreateOrderForm = () => {
    const qc = useQueryClient()

    return useMutation({
        mutationFn: async (data: CreateOrderForm) => {
            const res = await api.post("/order-forms", data)
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["order-form"] });
            toast.success("Order form created successfully!")
        }
    })
}