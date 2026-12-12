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

export const useDashboardAnalytics = () =>
    useQuery({
        queryKey: ["analytics", "overview"],
        queryFn: async () => {
            const res = await api.get("/analytics/overview");
            return res.data as AnalyticsOverview;
        },
    });

export const useSalesChart = () =>
    useQuery({
        queryKey: ["analytics", "sales-chart"],
        queryFn: async () => {
            const res = await api.get("/analytics/sales-chart");
            return res.data as SalesDataPoint[];
        },
    });

export const useGetLowStockAlerts = () =>
    useQuery({
        queryKey: ["analytics", "low-stock"],
        queryFn: async () => {
            const res = await api.get("/analytics/low-stock");
            return res.data as LowStockVariant[];
        },
    });

export const useTopProducts = () =>
    useQuery({
        queryKey: ["analytics", "top-products"],
        queryFn: async () => {
            const res = await api.get("/analytics/top-products");
            return res.data as TopProduct[];
        },
    });