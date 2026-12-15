"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "@/i18n/navigation"
import { useAuth } from "@/providers/auth-provider"

// Read a safe internal `?next=` redirect (mirrors useLogin in useAuthMutations).
const getNextParam = () => {
    if (typeof window === "undefined") return null

    const next = new URLSearchParams(window.location.search).get("next")
    if (!next || !next.startsWith("/") || next.startsWith("//")) return null

    return next
}

/**
 * Guards auth pages (login/register/…) against browser Back restoration.
 *
 * Middleware (proxy.ts) redirects authenticated visitors away from auth
 * pages, but Back-button restores can bypass it: the App Router serves the
 * page from its client cache without a server request, and bfcache restores
 * the frozen document without re-running effects. This guard covers both:
 *  - cached router navigation remounts the page -> effect redirects
 *  - bfcache restore fires `pageshow` (persisted) -> full reload, after
 *    which middleware performs the redirect
 *
 * While unauthenticated (register/verify/forgot flows) it is inert.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.replace(getNextParam() ?? "/dashboard")
        }
    }, [isAuthenticated, isLoading, router])

    useEffect(() => {
        const onPageShow = (event: PageTransitionEvent) => {
            if (event.persisted) window.location.reload()
        }
        window.addEventListener("pageshow", onPageShow)
        return () => window.removeEventListener("pageshow", onPageShow)
    }, [])

    if (!isLoading && isAuthenticated) return null

    return <>{children}</>
}
