import { useTranslations } from "next-intl"
import DoodleCrewFooter from "../ui/DoodleCrewFooter"

export default function Footer() {
    const t = useTranslations("Footer")
    
    return (
        <div className="w-full pt-8 md:pt-12">
            <DoodleCrewFooter 
                blurb={t("description")}
                copyright={t("copyrights")}
                doodleCount={0}
            />
        </div>
    )
}
