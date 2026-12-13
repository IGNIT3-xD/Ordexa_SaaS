import type { Metadata } from "next"

import { PublicOrderForm } from "@/components/storefront/PublicOrderForm"

export const instant = false

export const metadata: Metadata = {
    title: "Place an order | Ordexa",
    robots: {
        index: false,
        follow: false,
    },
}

export default async function PublicOrderPage({
    params,
}: {
    params: Promise<{ locale: string; token: string }>
}) {
    const { token } = await params

    return <PublicOrderForm token={token} />
}
