"use client"

import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Loader2 } from "lucide-react"

import { MembersTable } from "@/components/dashboard/businesses/MembersTable"
import { SettingsCourier } from "@/components/dashboard/settings/SettingsCourier"
import { SettingsMetaPage } from "@/components/dashboard/settings/SettingsMetaPage"
import { SettingsOrderForms } from "@/components/dashboard/settings/SettingsOrderForms"
import { useCurrentBusiness } from "@/hooks/useBusinessMutations"

export default function BusinessSettingsClient() {
    const t = useTranslations("Settings")
    const params = useParams()
    const businessId = params.businessId as string
    const { data: business, isLoading } = useCurrentBusiness(businessId)

    const role = business?.role ?? "STAFF"
    const isOwner = role === "OWNER"
    const canManageForms = role === "OWNER" || role === "MANAGER"

    return (
        <div className="space-y-8">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="max-w-2xl font-light text-sm text-[16px] para-color md:text-base">
                    {t("subtitle")}
                </p>
            </header>

            <SettingsOrderForms businessId={businessId} canManage={canManageForms} />

            <div className="grid gap-6 lg:grid-cols-2">
                <SettingsMetaPage businessId={businessId} canManage={isOwner} />
                <SettingsCourier businessId={businessId} canManage={isOwner} />
            </div>

            {isLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    {t("loadingTeam")}
                </div>
            ) : (
                <MembersTable
                    businessId={businessId}
                    canManage={isOwner}
                    canInvite={canManageForms}
                />
            )}
        </div>
    )
}
