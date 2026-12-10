import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

type Login = {
    email: string
    password: string
}

type VerifyEmail = {
    email: string
    code: string
}

type ForgotPassword = {
    email: string
}

type VerifyResetCode = {
    email: string
    code: string
}

type ResetPassword = {
    newPassword: string
}

type UpdateNameEmail = {
    name?: string
    email?: string
    currentPassword?: string
}

type UpdatePassword = {
    currentPassword: string
    newPassword: string
}

// Login Hook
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
            router.replace("/dashboard");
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
            router.replace("/auth/login");
        },
    });
};

// Forgot Password Hook
export const useForgotPassword = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: ForgotPassword) => {
            const res = await api.post("/auth/forgot-password", data);
            // Read the email from the input, not the response
            return { ...res.data, email: data.email };
        },
        onSuccess: (data) => {
            toast.success("A 6-digit reset code has been sent to your email.");
            router.push(
                `/auth/verify-reset-password-code?email=${encodeURIComponent(data.email)}`
            );
        },
    });
};

// Verify Reset Code Hook
export const useVerifyResetCode = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: VerifyResetCode) => {
            const res = await api.post("/auth/verify-reset-code", data);
            return res.data;
        },
        onSuccess: () => {
            toast.success("Code verified. You can now set a new password.");
            router.push("/auth/reset-password");
        },
    });
};

// Reset Password Hook
export const useResetPassword = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: ResetPassword) => {
            const res = await api.post("/auth/reset-password", data);
            return res.data;
        },
        onSuccess: () => {
            toast.success("Password reset successfully. Please log in.");
            router.push("/auth/login");
        },
    });
};

// Update Profile Name And Email Hoook
export const useUpdateNameEmail = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateNameEmail) => {
            const res = await api.patch("/my-profile", data)
            return res.data
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["me"] });
            toast.success("Profile updated successfully!")
        }
    })
}

// Update Profile Profile Pic Hook
export const useProfilePic = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: FormData) => {
            const res = await api.patch("/my-profile/profile-pic", data, {
                headers: { "Content-Type": "multipart/form-data" },
            })
            return res.data
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["me"] });
            toast.success("Profile picture updated successfully!")
        }
    })
}

// Update Password Hook
export const useUpdatePassword = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdatePassword) => {
            const res = await api.patch("/my-profile/password", data)
            return res.data
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["me"] });
            toast.success("Password updated successfully!")
        }
    })
}