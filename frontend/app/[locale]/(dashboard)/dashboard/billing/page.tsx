"use client"

import { useEffect } from "react"
import { useRouter } from "@/i18n/navigation"
import { useMyBusinessList } from "@/hooks/useBusinessMutations"
import { getLastBusinessId } from "@/lib/last-business"
import { Loader2 } from "lucide-react"

export default function BillingRedirect() {
    const router = useRouter()
    const { data: businesses, isLoading } = useMyBusinessList()

    useEffect(() => {
        if (isLoading) return

        if (!businesses || businesses.length === 0) {
            router.replace("/onboarding")
            return
        }

        const lastBusinessId = getLastBusinessId()
        const target =
            businesses.find((business) => business.id === lastBusinessId) ?? businesses[0]

        const status = new URLSearchParams(window.location.search).get("status")
        const query = status ? `?status=${encodeURIComponent(status)}` : ""
        router.replace(`/dashboard/${target.id}/billing${query}`)
    }, [businesses, isLoading, router])

    return (
        <div className="flex min-h-[60vh] flex-1 items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="size-10 animate-spin text-orange-500" />
                <p className="text-sm text-muted-foreground">Redirecting to billing...</p>
            </div>
        </div>
    )
}
