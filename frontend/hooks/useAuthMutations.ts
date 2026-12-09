import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

// Login Hook
type Login = {
    email: string
    password: string
}

type VerifyEmail = {
    email: string
    code: string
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

// Register Hook
export const useRegister = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: FormData) => {
            const res = await api.post("/auth/register", data, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            // Read the email from the INPUT FormData, not the response
            const email = data.get("email") as string;

            return { ...res.data, email };
        },
        onSuccess: (data) => {
            toast.success("A 6-digit code has been sent to your email.");
            router.push(`/auth/verify-email?email=${encodeURIComponent(data.email)}`);
        },
    });
};

// Verify Email Hook
export const useVerifyEmail = () => {
    const router = useRouter()

    return useMutation({
        mutationFn: async (data: VerifyEmail) => {
            const res = await api.post("/auth/verify-email", data)
            return res.data
        },
        onSuccess: async () => {
            toast.success("Successfully verified. You can login now.");
            router.push("/auth/login")
        }
    })
}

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