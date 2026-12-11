export const LAST_BUSINESS_COOKIE = "ordexa.lastBusinessId"

export function getLastBusinessId(): string | null {
    if (typeof document === "undefined") return null

    const match = document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith(`${LAST_BUSINESS_COOKIE}=`))

    if (!match) return null

    const value = match.slice(LAST_BUSINESS_COOKIE.length + 1)
    return value ? decodeURIComponent(value) : null
}

export function setLastBusinessId(businessId: string) {
    if (typeof document === "undefined") return

    document.cookie = `${LAST_BUSINESS_COOKIE}=${encodeURIComponent(
        businessId
    )}; path=/; max-age=31536000; samesite=lax`
}
