import axios, { isAxiosError } from 'axios'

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

        // Skip refresh logic for auth endpoints only. /my-profile IS included
        // so an expired access token can silently refresh on load (it returns
        // 401 for both "logged out" and "token expired" — the refresh attempt
        // distinguishes them, and the protected-path redirect below keeps
        // logged-out visitors on public pages from bouncing to login).
        const skipRefresh = [
            "/auth/login",
            "/auth/register",
            "/auth/refresh",
            "/auth/logout",
            "/auth/verify-email",
            "/auth/forgot-password",
            "/auth/verify-reset-code",
            "/auth/reset-password"
        ].some((url) => originalRequest.url?.includes(url));

        if (skipRefresh) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                originalRequest._retry = true;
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

                // Only a definitive auth rejection means the session is dead.
                // Network blips and 5xx responses should not log the user out.
                const refreshStatus = isAxiosError(refreshError)
                    ? refreshError.response?.status
                    : undefined;
                const sessionRejected = refreshStatus === 401 || refreshStatus === 403;

                // Only redirect from protected pages. On public pages a failed
                // refresh just means "logged out" — stay put and let the UI
                // render its logged-out state.
                if (sessionRejected && typeof window !== "undefined") {
                    const { pathname } = window.location;
                    const isProtectedPath =
                        pathname.includes("/dashboard") ||
                        pathname.includes("/onboarding") ||
                        pathname.includes("/profile");

                    if (isProtectedPath) {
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