import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

// Login Hook
type Login = {
    email: string
    password: string
}

export const useLogin = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: Login) => {
            const res = await api.post("/auth/login", data);
            return res.data;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["me"] });
            toast.success("Successfully logged in!")
            router.push("/");
        },
    });
};

// Logout Hook
export const useLogout = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: async () => {
            await api.post("/auth/logout");
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["me"] });
            // Clear all cached data
            queryClient.clear();
            // Redirect to login
            toast.success("Successfully logged out!")
            router.push("/auth/login");
        },
    });
};