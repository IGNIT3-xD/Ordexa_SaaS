import { useTranslations } from "next-intl"
import DoodleCrewFooter, { FooterColumn } from "../ui/DoodleCrewFooter"

export default function Footer() {
    const t = useTranslations("Footer")
    const rawLegalLinks = t.raw("legalLinks") as Record<string, string>;

    const legal = Object.entries(rawLegalLinks).map(([key, label]) => ({
        label,
        href: `/${key}`,
    }));

    const col: FooterColumn[] = [
        {
            title: t("productTitle"),
            links: [
                { label: t("productLinks.features"), href: "#" },
                { label: t("productLinks.pricing"), href: "#" },
                { label: t("productLinks.howItWorks"), href: "#" },
                { label: t("productLinks.faq"), href: "#" },
            ]
        },
        {
            title: t("legalTitle"),
            links: [
                { label: t("legalLinks.about"), href: "#" },
                { label: t("legalLinks.contact"), href: "#" },
                { label: t("legalLinks.privacy"), href: "#" },
                { label: t("legalLinks.terms"), href: "#" },
                { label: t("legalLinks.refund"), href: "#" },
            ]
        },
        {
            title: t("contactTitle"),
            links: [
                { label: t("contactInfo.email"), href: "#" },
                { label: t("contactInfo.phone"), href: "#" },
                { label: t("contactInfo.address"), href: "#" },
            ]
        },
    ]

    return (
        <div className="w-full pt-8 md:pt-12">
            <DoodleCrewFooter
                blurb={t("description")}
                copyright={t("copyrights")}
                doodleCount={0}
                legal={legal}
                columns={col}
                className="max-h-auto"
            />
        </div>
    )
}
