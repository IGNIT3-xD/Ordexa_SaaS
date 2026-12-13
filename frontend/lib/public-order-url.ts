export function getPublicOrderUrl(token: string) {
    const path = `/orders/${encodeURIComponent(token)}`
    if (typeof window === "undefined") return path

    const segment = window.location.pathname.split("/").filter(Boolean)[0]
    const locale = segment === "bn" || segment === "en" ? segment : "en"
    return `${window.location.origin}/${locale}${path}`
}
