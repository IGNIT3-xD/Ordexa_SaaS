"use client"

import { useEffect, useState } from "react"

import { MetaConnectionResult } from "@/components/dashboard/settings/MetaConnectionResult"
import { getLastBusinessId } from "@/lib/last-business"

export default function IntegrationsResultPage() {
    const [businessId, setBusinessId] = useState<string | null>(null)

    useEffect(() => {
        setBusinessId(getLastBusinessId())
    }, [])

    return <MetaConnectionResult businessId={businessId} />
}
