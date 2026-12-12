import { api } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export interface AnalyticsOverview {
    totalRevenue: number;
    totalConfirmedOrders: number;
    pendingOrders: number;
    pendingSubmissions: number;
}

export interface SalesDataPoint {
    date: string;
    revenue: number;
}

export interface TopProduct {
    productName: string;
    unitsSold: number;
    revenue: number | string;
}

export interface LowStockVariant {
    id: string;
    sku: string | null;
    size: string | null;
    color: string | null;
    stock: number;
    product: { name: string };
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const analyticsKey = (businessId: string | undefined, metric: string) =>
    ["analytics", businessId ?? null, metric] as const

export const useDashboardAnalytics = (businessId?: string) =>
    useQuery({
        queryKey: analyticsKey(businessId, "overview"),
        queryFn: async () => {
            const res = await api.get("/analytics/overview", businessHeader(businessId));
            return res.data as AnalyticsOverview;
        },
    });

export const useSalesChart = (businessId?: string) =>
    useQuery({
        queryKey: analyticsKey(businessId, "sales-chart"),
        queryFn: async () => {
            const res = await api.get("/analytics/sales-chart", businessHeader(businessId));
            return res.data as SalesDataPoint[];
        },
    });

export const useGetLowStockAlerts = (businessId?: string) =>
    useQuery({
        queryKey: analyticsKey(businessId, "low-stock"),
        queryFn: async () => {
            const res = await api.get("/analytics/low-stock", businessHeader(businessId));
            return res.data as LowStockVariant[];
        },
    });

export const useTopProducts = (businessId?: string) =>
    useQuery({
        queryKey: analyticsKey(businessId, "top-products"),
        queryFn: async () => {
            const res = await api.get("/analytics/top-products", businessHeader(businessId));
            return res.data as TopProduct[];
        },
    });
