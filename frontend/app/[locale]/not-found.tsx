"use client"

import { useLocale, useTranslations } from "next-intl"
import NotFoundContent from "@/components/shared/NotFoundContent"

export default function NotFound() {
    const t = useTranslations("NotFound")
    const locale = useLocale()

    return (
        <NotFoundContent
            heading={t("heading")}
            message={t("message")}
            homeLabel={t("home")}
            homeHref={`/${locale}`}
        />
    )
}
