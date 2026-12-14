import { useTranslations } from "next-intl"

import { ProfileCard } from "@/components/dashboard/profile/ProfileCard"
import { ProfileDetailsForm } from "@/components/dashboard/profile/ProfileDetailsForm"
import { ProfilePasswordForm } from "@/components/dashboard/profile/ProfilePasswordForm"
import { ProfilePhotoForm } from "@/components/dashboard/profile/ProfilePhotoForm"
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "My Profile",
    description: "User profile",
    robots: {
        index: false,
        follow: false,
    },
};

export default function ProfilePage() {
    const t = useTranslations("Profile")

    return (
        <div className="main-layout py-16 md:py-24">
            <header className="mb-8">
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
