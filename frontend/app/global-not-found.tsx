import type { Metadata } from "next"
import { Suspense } from "react"
import { headers } from "next/headers"
import { Hind_Siliguri, Inter, Raleway } from "next/font/google"
import "./globals.css"
import NotFoundContent from "@/components/shared/NotFoundContent"
import { routing, type AppLocale } from "@/i18n/routing"
import en from "@/messages/en.json"
import bn from "@/messages/bn.json"

export const metadata: Metadata = {
    title: "404 - Page Not Found",
    description: "The page you are looking for does not exist.",
}

const inter = Inter({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700", "800", "900"],
    variable: "--font-inter",
    display: "swap",
})

const raleway = Raleway({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700", "800", "900"],
    variable: "--font-raleway",
    display: "swap",
})

const hindSiliguri = Hind_Siliguri({
    subsets: ["bengali", "latin"],
    weight: ["300", "400", "500", "600", "700"],
    variable: "--font-bangla",
    display: "swap",
})

const messages = { en: en.NotFound, bn: bn.NotFound }

async function resolveLocale(): Promise<AppLocale> {
    const headerList = await headers()
    const locales = routing.locales as readonly string[]

    const fromHeader = headerList.get("x-next-intl-locale")
    if (fromHeader && locales.includes(fromHeader)) return fromHeader as AppLocale

    const cookie = headerList.get("cookie") ?? ""
    const cookieLocale = cookie
        .split(";")
        .map(part => part.trim().split("="))
        .find(([name]) => name === "NEXT_LOCALE")?.[1]
    if (cookieLocale && locales.includes(cookieLocale)) return cookieLocale as AppLocale

    const referer = headerList.get("referer")
    if (referer) {
        try {
            const segment = new URL(referer).pathname.split("/")[1]
            if (locales.includes(segment)) return segment as AppLocale
        } catch {
            // ignore malformed referer
        }
    }

    return routing.defaultLocale as AppLocale
}

async function GlobalNotFoundContent() {
    const locale = await resolveLocale()
    const t = messages[locale]

    return (
        <div className={locale === "bn" ? "font-bangla" : "font-inter"}>
            <NotFoundContent
                heading={t.heading}
                message={t.message}
                homeLabel={t.home}
                homeHref={`/${locale}`}
            />
        </div>
    )
}

export default function GlobalNotFound() {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={[
                "h-full antialiased",
                inter.variable,
                raleway.variable,
                hindSiliguri.variable,
                "font-inter",
            ].join(" ")}
        >
            <body className="bg-background text-foreground min-h-full">
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((t===null||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){}})()`,
                    }}
                />
                <Suspense fallback={null}>
                    <GlobalNotFoundContent />
                </Suspense>
            </body>
        </html>
    )
}
