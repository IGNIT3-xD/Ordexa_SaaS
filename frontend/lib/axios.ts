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

// Response Interceptor: Handle Token Expiration (401)
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If the error is 401 (Unauthorized) and we haven't retried this request yet
        if (error.response?.status === 401 && !originalRequest._retry) {

            // Prevent infinite loops if the refresh endpoint itself fails
            if (originalRequest.url === "/auth/refresh" || originalRequest.url === "/auth/login") {
                return Promise.reject(error);
            }

            if (isRefreshing) {
                // If a refresh is already in progress, queue this request
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then(() => api(originalRequest))
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Attempt to refresh the access token
                await api.post("/auth/refresh");

                // If successful, process the queued requests and retry the original
                processQueue(null);
                return api(originalRequest);
            } catch (refreshError) {
                // If refresh fails (e.g., refresh token expired), log the user out
                processQueue(refreshError, null);

                if (typeof window !== "undefined") {
                    // Redirect to login page (adjust path if using locale routing)
                    window.location.href = "/login";
                }
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);