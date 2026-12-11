import { api } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query"

// Dashboard Analytics
export const useDashboardAnalytics = () => {
    return useQuery({
        queryKey: ["dashboard"],
        queryFn: async () => {
            const res = await api.get("/analytics/overview");
            return res.data
        }
    })
}

// Sales Chart
export const useSalesChart = () => {
    return useQuery({
        queryKey: ["dashboard"],
        queryFn: async () => {
            const res = await api.get("/analytics/sales-chart");
            return res.data
        }
    })
}

// Low Stock Alerts
export const useGetLowStockAlerts = () => {
    return useQuery({
        queryKey: ["dashboard"],
        queryFn: async () => {
            const res = await api.get("/analytics/low-stock");
            return res.data
        }
    })
}

// Top 5 Products
export const useTopProducts = () => {
    return useQuery({
        queryKey: ["dashboard"],
        queryFn: async () => {
            const res = await api.get("/analytics/top-products");
            return res.data
        }
    })
}
