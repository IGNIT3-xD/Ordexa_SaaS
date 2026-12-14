import axios from 'axios'

export const api = axios.create({
    // Always hit our own `/api` route handler, which proxies to the real backend.
    // This keeps auth cookies first-party so the browser actually sends them.
    baseURL: "/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Dashboard routes that are not scoped to a single business. Their path
// segment must never be treated as a business id.
const UNSCOPED_DASHBOARD_SEGMENTS = new Set(["businesses", "integrations", "billing"]);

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

                // Leave explicit headers (e.g. on unscoped pages) untouched and
                // never send a static route name as the business id.
                if (
                    !UNSCOPED_DASHBOARD_SEGMENTS.has(businessId) &&
                    !config.headers["x-business-id"]
                ) {
                    config.headers["x-business-id"] = businessId;
                }
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Silent Refresh on 401
let isRefreshing = false;
type QueuedRequest = {
    resolve: (value: unknown) => void;
    reject: (reason?: unknown) => void;
};
let failedQueue: QueuedRequest[] = [];

const processQueue = (error: unknown) => {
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

        // Skip refresh logic for auth endpoints and /my-profile.
        // These endpoints return 401 for legitimate "not logged in" reasons,
        // not because a valid session expired. Refreshing here would cause the
        // app to bounce every logged-out visitor to /login on first load.
        const skipRefresh = [
            "/auth/login",
            "/auth/register",
            "/auth/refresh",
            "/auth/logout",
            "/auth/verify-email",
            "/auth/forgot-password",
            "/auth/verify-reset-code",
            "/auth/reset-password",
            "/my-profile"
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
                    const { pathname } = window.location;
                    const isOnAuthPage =
                        pathname.includes("/login") ||
                        pathname.includes("/register");

                    if (!isOnAuthPage) {
                        const segment = pathname.split("/").filter(Boolean)[0];
                        const locale =
                            segment === "bn" || segment === "en" ? segment : "en";
                        window.location.href = `/${locale}/auth/login`;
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