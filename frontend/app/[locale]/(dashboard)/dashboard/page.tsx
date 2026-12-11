"use client"

import { useEffect, useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "@/i18n/navigation"
import { useMyBusinessList } from "@/hooks/useBusinessMutations"
import { getLastBusinessId } from "@/lib/last-business"
import { BusinessSelection } from "@/components/dashboard/BusinessSelection"

export default function DashboardIndexPage() {
    const router = useRouter()
    const { data, isLoading } = useMyBusinessList()
    const [showSelection, setShowSelection] = useState(false)

    useEffect(() => {
        if (isLoading) return

        const businesses = data ?? []

        if (businesses.length === 0) {
            router.replace("/onboarding")
            return
        }

        const lastBusinessId = getLastBusinessId()
        if (lastBusinessId && businesses.some((business) => business.id === lastBusinessId)) {
            router.replace(`/dashboard/${lastBusinessId}`)
            return
        }

        if (businesses.length === 1) {
            router.replace(`/dashboard/${businesses[0].id}`)
            return
        }

        setShowSelection(true)
    }, [data, isLoading, router])

    if (isLoading || !showSelection) {
        return (
            <div className="space-y-6">
                <div className="space-y-3">
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-4 w-80" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-48 w-full rounded-2xl" />
                    ))}
                </div>
            </div>
        )
    }

    return <BusinessSelection businesses={data ?? []} />
}
