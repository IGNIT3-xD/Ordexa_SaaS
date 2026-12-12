"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { DollarSign, ShoppingBag, Clock, AlertCircle } from "lucide-react";

import {
    useDashboardAnalytics,
    useSalesChart,
    useTopProducts,
    useGetLowStockAlerts,
} from "@/hooks/useAnalytics";
import { SalesChart } from "@/components/dashboard/analytics/SalesChart";
import { LowStockAlert } from "@/components/dashboard/analytics/LowStockAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/analytics/StatCards";
import { TopProducts } from "@/components/dashboard/analytics/TopProducts";

export function AnalyticsDashboardClient() {
    const t = useTranslations("Dashboard");
    const params = useParams();
    const businessId = params.businessId as string;

    const { data: overview, isLoading: overviewLoading } = useDashboardAnalytics();
    const { data: sales, isLoading: salesLoading } = useSalesChart();
    const { data: topProducts, isLoading: topLoading } = useTopProducts();
    const { data: lowStock, isLoading: lowStockLoading } = useGetLowStockAlerts();

    // Welcome message for users who just finished onboarding
    useEffect(() => {
        if (sessionStorage.getItem("ordexa.pendingWelcome") === "1") {
            sessionStorage.removeItem("ordexa.pendingWelcome");
            toast.success(t("toast"));
        }
    }, []);

    if (overviewLoading || salesLoading || topLoading || lowStockLoading) {
        return (
            <div className="space-y-6">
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
            <div>
                <h1 className="font-raleway text-2xl md:text-3xl font-medium text-color">
                    {t("overview") || "Overview"}
                </h1>
                <p className="text-sm md:text-base text-muted-foreground mt-1">
                    {t("overviewDesc") || "Here's how your business is performing."}
                </p>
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