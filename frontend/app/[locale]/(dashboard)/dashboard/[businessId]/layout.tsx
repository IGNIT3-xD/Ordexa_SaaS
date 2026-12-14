"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { useMyBusinessList } from "@/hooks/useBusinessMutations";
import { setLastBusinessId } from "@/lib/last-business";
import Loading from "@/components/shared/Loading";

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const router = useRouter();
    const businessId = params.businessId as string;
    const { data: businesses, isLoading } = useMyBusinessList();

    const isValidBusiness = businesses?.some((b) => b.id === businessId) ?? false;

    useEffect(() => {
        if (isLoading) return;

        if (!businesses || businesses.length === 0) {
            router.replace("/onboarding");
            return;
        }

        if (!isValidBusiness) {
            // User tried to access a business they don't own
            router.replace(`/dashboard/${businesses[0].id}`);
            return;
        }

        setLastBusinessId(businessId);
    }, [businessId, isValidBusiness, businesses, isLoading, router]);

    if (isLoading || !isValidBusiness) {
        return (
            <div className="flex flex-1 items-center justify-center min-h-[60vh]">
                <Loading />
            </div>
        );
    }

    return <>{children}</>;
}