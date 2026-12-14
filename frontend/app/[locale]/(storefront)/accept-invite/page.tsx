import type { Metadata } from "next"
import { Suspense } from "react"

import { AcceptInvitation } from "@/components/invitation/AcceptInvitation"

export const metadata: Metadata = {
    title: "Accept invitation",
    robots: {
        index: false,
        follow: false,
    },
}

export default function AcceptInvitePage() {
    return (
        <div className="flex min-h-svh items-center justify-center bg-transparent p-6">
            <div className="w-full max-w-md">
                <Suspense>
                    <AcceptInvitation />
                </Suspense>
            </div>
        </div>
    )
}