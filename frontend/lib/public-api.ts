import axios from "axios"

/**
 * Public storefront client.
 *
 * Intentionally separate from the dashboard `api` client:
 * - no credentials/cookies are sent
 * - no x-business-id interceptor
 * - no auth refresh/login redirect interceptor
 * This keeps anonymous storefront traffic independent of a signed-in dashboard session.
 */
export const publicApi = axios.create({
    baseURL: "/api",
    withCredentials: false,
    timeout: 20_000,
    headers: {
        "Content-Type": "application/json",
    },
})
