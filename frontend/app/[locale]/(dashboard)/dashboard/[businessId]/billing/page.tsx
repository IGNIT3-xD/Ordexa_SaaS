import BillingPageClient from "@/components/dashboard/billing/BillingPageClient"

export const instant = false

export default async function BillingAndSubscriptionPage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string }>
}) {
    const { status } = await searchParams

    return <BillingPageClient initialStatus={status} />
}
