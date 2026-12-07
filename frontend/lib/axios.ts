import axios from 'axios'

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// REQUEST INTERCEPTOR: Extract businessId from URL
api.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") {
            // Path looks like: /en/dashboard/cm3xyz123/orders
            // We split it and find the segment after "dashboard"
            const pathSegments = window.location.pathname.split("/").filter(Boolean);
            const dashboardIdx = pathSegments.indexOf("dashboard");

            if (dashboardIdx !== -1 && pathSegments[dashboardIdx + 1]) {
                const businessId = pathSegments[dashboardIdx + 1];
                config.headers["x-business-id"] = businessId;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Silent Refresh on 401
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any) => {
    failedQueue.forEach((prom) => {
        if (error) prom.reject(error);
        else prom.resolve(null);
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (originalRequest.url === "/auth/refresh" || originalRequest.url === "/auth/login") {
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then(() => api(originalRequest))
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                await api.post("/auth/refresh");
                processQueue(null);
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError);
                if (typeof window !== "undefined") {
                    window.location.href = "/auth/login";
                }
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);