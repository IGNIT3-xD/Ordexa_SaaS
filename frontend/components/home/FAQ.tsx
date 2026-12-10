import { useTranslations } from "next-intl"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion"

export const FAQ = () => {
    const t = useTranslations("FAQ")
    const FAQ_KEYS = ["q1", "q2", "q3", "q4", "q5", "q6"] as const

    return (
        <section id="faq" className="main-layout py-8 md:py-12 scroll-mt-24">
            <div className="mb-12 text-center">
                <h1 className="heading text-color mb-4">
                    {t.rich("heading", {
                        Anim: (chunks) => (
                            <span className="text-shimmer-orange-light dark:text-shimmer-orange-dark">
                                {chunks}
                            </span>
                        ),
                    })}
                </h1>
                <p className="para-color para">{t("subheading")}</p>
            </div>

            {/* Accorodion Here */}
            <Accordion
                type="single"
                collapsible
                className="max-w-2xl rounded-lg border mx-auto bg-white/20 dark:bg-black/20"
                defaultValue="billing"
            >
                {FAQ_KEYS.map((item) => (
                    <AccordionItem
                        key={item}
                        value={item}
                        className="border-b px-4 last:border-b-0"
                    >
                        <AccordionTrigger className="font-raleway font-medium py-4 text-[14px]">{t(`${item}.question`)}</AccordionTrigger>
                        <AccordionContent>{t(`${item}.answer`)}</AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </section>
    )
}
