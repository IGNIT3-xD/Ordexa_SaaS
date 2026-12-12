"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useMyBusinessList } from "@/hooks/useBusinessMutations";
import { Loader2 } from "lucide-react";

export default function DashboardRedirect() {
    const router = useRouter();
    const { data: businesses, isLoading } = useMyBusinessList();

    useEffect(() => {
        if (isLoading) return;

        if (!businesses || businesses.length === 0) {
            // No business yet — send to onboarding
            router.replace("/onboarding");
        } else {
            // Has business(es) — send to the first one
            router.replace(`/dashboard/${businesses[0].id}`);
        }
    }, [businesses, isLoading, router]);

    return (
        <div className="flex flex-1 items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
            </div>
        </div>
    );
}