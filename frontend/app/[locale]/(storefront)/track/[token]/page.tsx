import type { Metadata } from "next"

import { PublicTracking } from "@/components/storefront/PublicTracking"

export const instant = false

export const metadata: Metadata = {
    title: "Track your order | Ordexa",
    robots: {
        index: false,
        follow: false,
    },
}

export default async function PublicTrackingPage({
    params,
}: {
    params: Promise<{ locale: string; token: string }>
}) {
    const { token } = await params

    return <PublicTracking token={token} />
}
