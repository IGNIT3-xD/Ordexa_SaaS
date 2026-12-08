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

        // Skip refresh logic for auth endpoints, including /my-profile
        // These endpoints return 401 for legitimate "not logged in" reasons,
        // not because a valid session expired.
        const skipRefresh = [
            "/auth/login",
            "/auth/register",
            "/auth/refresh",
            "/auth/logout",
            // "/my-profile",
        ].some((url) => originalRequest.url?.includes(url));

        if (skipRefresh) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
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

                // Only redirect if we're NOT already on the login/register page
                if (typeof window !== "undefined") {
                    const isOnAuthPage =
                        window.location.pathname.includes("/login") ||
                        window.location.pathname.includes("/register");

                    if (!isOnAuthPage) {
                        window.location.href = "/login";
                    }
                }
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);