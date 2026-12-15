"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import Folder, { type FolderItem } from "@/components/ui/FolderAnim"

const TESTIMONIAL_KEYS = ["t1", "t2", "t3", "t4", "t5"] as const

function TestimonialPaper({
    quote,
    name,
    brand,
    location,
}: {
    quote: string
    name: string
    brand: string
    location: string
}) {
    return (
        <div
            className="box-border flex h-full flex-col"
            style={{
                gap: "calc(5px * var(--folder-scale))",
                padding:
                    "calc(10px * var(--folder-scale)) calc(11px * var(--folder-scale))",
            }}
        >
            <div
                aria-label="5 out of 5 stars"
                style={{
                    color: "#f97316",
                    fontSize: "calc(8.5px * var(--folder-scale))",
                    letterSpacing: "calc(1.5px * var(--folder-scale))",
                    lineHeight: 1,
                }}
            >
                ★★★★★
            </div>

            <p className="text-[#1a1a1b] dark:text-[#F5F5F0]"
                style={{
                    fontSize: "calc(6.9px * var(--folder-scale))",
                    lineHeight: 1.45,
                    margin: 0,
                }}
            >
                &ldquo;{quote}&rdquo;
            </p>

            <div
                style={{
                    borderTop: "1px solid rgb(23 23 23 / 0.12)",
                    marginTop: "auto",
                    paddingTop: "calc(6px * var(--folder-scale))",
                }}
            >
                <p className="text-[#1a1a1b] dark:text-[#F5F5F0] font-raleway font-semibold"
                    style={{
                        fontSize: "calc(7.8px * var(--folder-scale))",
                        fontWeight: 600,
                        lineHeight: 1.25,
                        margin: 0,
                    }}
                >
                    {name}
                </p>
                <p className="text-[#1a1a1b] dark:text-[#F5F5F0]"
                    style={{
                        fontSize: "calc(6.4px * var(--folder-scale))",
                        lineHeight: 1.3,
                        margin: "calc(2px * var(--folder-scale)) 0 0",
                    }}
                >
                    {brand} · {location}
                </p>
            </div>
        </div>
    )
}

export const Testimonials = () => {
    const t = useTranslations("Testimonials")
    const { resolvedTheme } = useTheme()
    const [folderSize, setFolderSize] = useState(1.35)

    useEffect(() => {
        const update = () => {
            setFolderSize(Math.min(1.85, Math.max(0.68, window.innerWidth / 740)))
        }

        update()
        window.addEventListener("resize", update)
        return () => window.removeEventListener("resize", update)
    }, [])

    const items: FolderItem[] = TESTIMONIAL_KEYS.map(key => ({
        title: t(`${key}.name`),
        content: (
            <TestimonialPaper
                quote={t(`${key}.quote`)}
                name={t(`${key}.name`)}
                brand={t(`${key}.brand`)}
                location={t(`${key}.location`)}
            />
        ),
    }))

    return (
        <section id="testimonials" className="overflow-x-clip py-8 md:py-12 scroll-mt-24">
            <div className="text-center">
                <h2 className="heading text-color mb-4">
                    {t.rich("heading", {
                        Anim: (chunks) => (
                            <span className="text-shimmer-orange-light dark:text-shimmer-orange-dark">
                                {chunks}
                            </span>
                        ),
                    })}
                </h2>
                <p className="para-color para">
                    {t('subheading')}
                </p>
            </div>

            <div className="mt-24 flex justify-center px-4 pb-6">
                <Folder
                    label={t("folderLabel")}
                    items={items}
                    mode="flap"
                    variant="glass"
                    layout="spread"
                    color="#f97316"
                    paperColor="#FFF"
                    tabPosition="center"
                    openOn="click"
                    size={folderSize}
                    tilt={0.5}
                    speed={1}
                    bounce={0.4}
                    peek
                    intro
                    draggable
                    zoomOnClick
                    defaultOpen={false}
                    theme={resolvedTheme === "light" ? "light" : "dark"}
                    className="folder-paper-vars"
                />
            </div>
        </section>
    )
}
