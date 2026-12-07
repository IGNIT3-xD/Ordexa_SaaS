import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useRouter } from "next/navigation";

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
        onSuccess: async (data) => {
            console.log(data);

            await queryClient.invalidateQueries({ queryKey: ["me"] });
            router.push("/");
            router.refresh();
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
        onSuccess: () => {
            // Clear all cached data
            queryClient.clear();
            // Redirect to login
            router.push("/login");
        },
    });
};