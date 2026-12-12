"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { DollarSign, ShoppingBag, Clock, AlertCircle, Sparkles } from "lucide-react";

import {
    useDashboardAnalytics,
    useSalesChart,
    useTopProducts,
    useGetLowStockAlerts,
} from "@/hooks/useAnalytics";
import { useMyBusinessList } from "@/hooks/useBusinessMutations";
import { useAuth } from "@/providers/auth-provider";
import { SalesChart } from "@/components/dashboard/analytics/SalesChart";
import { LowStockAlert } from "@/components/dashboard/analytics/LowStockAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/analytics/StatCards";
import { TopProducts } from "@/components/dashboard/analytics/TopProducts";

export function AnalyticsDashboardClient() {
    const t = useTranslations("Dashboard");
    const params = useParams();
    const businessId = params.businessId as string;
    const { user } = useAuth();
    const { data: businesses } = useMyBusinessList();

    const { data: overview, isLoading: overviewLoading } = useDashboardAnalytics(businessId);
    const { data: sales, isLoading: salesLoading } = useSalesChart(businessId);
    const { data: topProducts, isLoading: topLoading } = useTopProducts(businessId);
    const { data: lowStock, isLoading: lowStockLoading } = useGetLowStockAlerts(businessId);

    const currentBusiness =
        businesses?.find((business) => business.id === businessId) ?? businesses?.[0];
    const firstName =
        user?.name?.trim().split(/\s+/)[0] || user?.email?.split("@")[0] || "";
    const heading = currentBusiness
        ? firstName
            ? t("welcome", { name: firstName, business: currentBusiness.name })
            : t("welcomeBusiness", { business: currentBusiness.name })
        : t("overview") || "Overview";

    // Welcome message for users who just finished onboarding
    useEffect(() => {
        if (sessionStorage.getItem("ordexa.pendingWelcome") === "1") {
            sessionStorage.removeItem("ordexa.pendingWelcome");
            toast.success(t("toast"));
        }
    }, [t]);

    if (overviewLoading || salesLoading || topLoading || lowStockLoading) {
        return (
            <div className="space-y-6 pt-3 pb-8">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-96 rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pt-3 pb-8">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1.5">
                    <h1 className="font-raleway text-2xl font-medium tracking-tight text-color md:text-3xl">
                        {heading}
                    </h1>
                    <p className="text-sm text-muted-foreground md:text-base">
                        {t("overviewDesc")}
                    </p>
                </div>
                {currentBusiness ? (
                    <div className="flex items-center gap-2 rounded-2xl border border-black/5 bg-white/50 px-4 py-2.5 text-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/3">
                        <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                            {currentBusiness.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="max-w-40 truncate font-medium">
                            {currentBusiness.name}
                        </span>
                    </div>
                ) : null}
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title={t("totalRevenue") || "Total Revenue"}
                    value={`৳${(overview?.totalRevenue ?? 0).toLocaleString()}`}
                    icon={<DollarSign className="w-5 h-5" />}
                    accent="green"
                />
                <StatCard
                    title={t("confirmedOrders") || "Confirmed Orders"}
                    value={overview?.totalConfirmedOrders ?? 0}
                    icon={<ShoppingBag className="w-5 h-5" />}
                    accent="orange"
                />
                <StatCard
                    title={t("pendingOrders") || "Pending Orders"}
                    value={overview?.pendingOrders ?? 0}
                    icon={<Clock className="w-5 h-5" />}
                    subtitle={`${overview?.pendingSubmissions ?? 0} ${t("subtitle")}`}
                    accent="blue"
                />
                <StatCard
                    title={t("lowStockItems") || "Low Stock Items"}
                    value={lowStock?.length ?? 0}
                    icon={<AlertCircle className="w-5 h-5" />}
                    accent={lowStock && lowStock.length > 0 ? "red" : "green"}
                />
            </div>

            {/* Sales Chart */}
            <SalesChart data={sales ?? []} />

            {/* Two Column: Top Products + Low Stock */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TopProducts data={topProducts ?? []} />
                <LowStockAlert data={lowStock ?? []} businessId={businessId} />
            </div>
        </div>
    );
}
