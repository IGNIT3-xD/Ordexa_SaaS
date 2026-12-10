"use client";

import { createContext, useContext, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { api } from "@/lib/axios";

interface User {
    id: string;
    email: string;
    name: string;
    profilePic?: string;
    isVerified: boolean;
    createdAt?: string;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    // Fetch the current user on load
    const { data: user, isLoading } = useQuery({
        queryKey: ["me"],
        queryFn: async () => {
            try {
                const res = await api.get("/my-profile");
                return res.data as User;
            } catch (error) {
                if (isAxiosError(error) && error.response?.status === 401)
                    return null; // Not logged in
                throw error;
            }
        },
        retry: false, // Don't retry if they are just not logged in
    });

    return (
        <AuthContext.Provider value={{ user: user || null, isLoading, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
};