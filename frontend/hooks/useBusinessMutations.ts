import { api } from "@/lib/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export type BusinessRole = "OWNER" | "MANAGER" | "STAFF"

export interface Business {
    id: string
    name: string
    slug: string
    currency: string
    timezone: string
    status: string
    isDeleted: boolean
    createdAt: string
    updatedAt: string
    role: BusinessRole
}

export interface BusinessMember {
    id: string
    userId: string
    businessId: string
    role: BusinessRole
    createdAt: string
    updatedAt: string
    user: {
        id: string
        name: string | null
        email: string
        profilePic: string | null
    }
}

type CreateBusiness = {
    name: string
    slug: string
}

type UpdateBusiness = {
    name?: string
    slug?: string
    businessId?: string
}

type InviteMember = {
    email: string
    role: "MANAGER" | "STAFF"
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

// My Businesses List Hook
export const useMyBusinessList = () => {
    return useQuery({
        queryKey: ["my-businesses"],
        queryFn: async () => {
            const res = await api.get("/businesses");
            return res.data as Business[];
        },
        staleTime: 60_000,
    });
};

// Create Business
export const useCreateBusiness = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateBusiness) => {
            const res = await api.post("/businesses", data);
            return res.data as Business
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-businesses"] });
            toast.success("Business created successfully!")
        },
    })
}

// Access Current Active Business
export const useCurrentBusiness = (businessId?: string) => {
    return useQuery({
        queryKey: ["current-business", businessId ?? null],
        queryFn: async () => {
            const res = await api.get("/businesses/current", businessHeader(businessId))
            return res.data as Business
        },
    })
}

// Update Business
export const useUpdateBusiness = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async ({ businessId, ...data }: UpdateBusiness) => {
            const res = await api.patch("/businesses/current", data, businessHeader(businessId));
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-businesses"] });
            await qc.invalidateQueries({ queryKey: ["current-business"] });
            toast.success("Business profile updated successfully!")
        },
    })
}

// Delete Business
export const useDeleteCurrentBusiness = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (businessId?: string) => {
            const res = await api.delete("/businesses/current", businessHeader(businessId));
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-businesses"] });
            await qc.invalidateQueries({ queryKey: ["current-business"] });
            toast.success("Business deleted successfully!")
        },
    })
}

// Get All Members Access In Current Business
export const useMemberList = (businessId?: string) => {
    return useQuery({
        queryKey: ["current-business-members", businessId ?? null],
        queryFn: async () => {
            const res = await api.get("/businesses/current/members", businessHeader(businessId))
            return res.data as BusinessMember[]
        },
    })
}

// Send Invitations
export const useSendInvitaion = (businessId?: string) => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: InviteMember) => {
            const res = await api.post("/businesses/current/invitations", data, businessHeader(businessId));
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-businesses"] });
            await qc.invalidateQueries({ queryKey: ["current-business-members"] });
            toast.success("Invitation sent successfully!")
        },
    })
}

// Accept Invitation
export const useAcceptInvitaion = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (token: string) => {
            const res = await api.post("/businesses/invitations/accept", { token });
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["my-businesses"] });
            await qc.invalidateQueries({ queryKey: ["current-business-members"] });
            toast.success("Invitation accepted successfully!")
        },
    })
}

// Update Member Role
export const useUpdateMemberRole = (id: string, businessId?: string) => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (role: "MANAGER" | "STAFF") => {
            const res = await api.patch(
                `/businesses/current/members/${id}/role`,
                { role },
                businessHeader(businessId)
            );
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["current-business-members"] });
            toast.success("Member role updated successfully!")
        },
    })
}

// Remove Member
export const useRemoveMember = (id: string, businessId?: string) => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const res = await api.delete(
                `/businesses/current/members/${id}`,
                businessHeader(businessId)
            );
            return res.data
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["current-business-members"] });
            toast.success("Member removed successfully!")
        },
    })
}
