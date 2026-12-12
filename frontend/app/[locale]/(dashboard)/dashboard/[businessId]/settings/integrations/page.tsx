"use client"

import { useParams } from "next/navigation"

import { MetaConnectionResult } from "@/components/dashboard/settings/MetaConnectionResult"

export default function BusinessMetaIntegrationResultPage() {
    const params = useParams()
    const businessId = params.businessId as string

    return <MetaConnectionResult businessId={businessId} />
}
