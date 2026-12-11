"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { Loader2 } from "lucide-react"

import { useRouter } from "@/i18n/navigation"
import { useMyBusinessList } from "@/hooks/useBusinessMutations"
import { BusinessSetupForm } from "@/components/onboarding/BusinessSetupForm"

export default function OnboardingPage() {
    const t = useTranslations("Onboarding")
    const router = useRouter()
    const { data, isLoading } = useMyBusinessList()
    const hasBusiness = (data?.length ?? 0) > 0

    useEffect(() => {
        if (!isLoading && hasBusiness) {
            router.replace("/dashboard")
        }
    }, [isLoading, hasBusiness, router])

    if (isLoading || hasBusiness) {
        return (
            <div className="flex items-center gap-3 text-muted-foreground">
                <Loader2 className="size-5 animate-spin" />
                <span className="text-sm">{t("checking")}</span>
            </div>
        )
    }

    return <BusinessSetupForm />
}
