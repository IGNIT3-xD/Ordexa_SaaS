import { Suspense } from "react"

import { AcceptInvitation } from "@/components/invitation/AcceptInvitation"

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
