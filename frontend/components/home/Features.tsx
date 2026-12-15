"use client"

import { useTranslations } from "next-intl"

import { NotchedProjectCard } from "@/components/shared/NotchedProjectCard"

const FEATURES = [
    { key: "fraud", image: "/fraudguard.svg" },
    { key: "courier", image: "/steadfast-booking.svg" },
    { key: "messenger", image: "/automated-messenger-update.svg" },
    { key: "inventory", image: "/real-time-inventory.svg" },
] as const

export const Features = () => {
    const t = useTranslations("Features")

    return (
        <section id="features" className="main-layout scroll-mt-24 pt-4 pb-8 md:pb-12">
            <div className="mb-12 text-center">
                <h2 className="heading text-color mb-4">
                    {t.rich("heading", {
                        Anim: (chunks) => (
                            <span className="text-shimmer-orange-light dark:text-shimmer-orange-dark">
                                {chunks}
                            </span>
                        ),
                    })}
                </h2>
                <p className="para-color para">{t("subheading")}</p>
            </div>

            <div className="main-layout grid gap-x-5 gap-y-12 md:grid-cols-2 lg:gap-x-8 xl:grid-cols-4">
                {FEATURES.map(({ key, image }) => {
                    const title = t(`${key}.title`)

                    return (
                        <NotchedProjectCard
                            key={key}
                            title={title}
                            description={t(`${key}.description`)}
                            image={image}
                            imageAlt={title}
                            accent="#FF6900"
                        />
                    )
                })}
            </div>
        </section>
    )
}