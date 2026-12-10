import { useTranslations } from "next-intl"

import { ProfileCard } from "@/components/dashboard/profile/ProfileCard"
import { ProfileDetailsForm } from "@/components/dashboard/profile/ProfileDetailsForm"
import { ProfilePasswordForm } from "@/components/dashboard/profile/ProfilePasswordForm"
import { ProfilePhotoForm } from "@/components/dashboard/profile/ProfilePhotoForm"

export default function ProfilePage() {
    const t = useTranslations("Profile")

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 py-2">
            <header className="space-y-2">
                <h1 className="heading text-color">{t("title")}</h1>
                <p className="font-light text-sm md:text-[16px] max-w-2xl para-color">{t("subtitle")}</p>
            </header>

            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <div className="space-y-6">
                    <ProfileCard />
                    <ProfilePhotoForm />
                </div>
                <div className="space-y-6">
                    <ProfileDetailsForm />
                    <ProfilePasswordForm />
                </div>
            </div>
        </div>
    )
}
