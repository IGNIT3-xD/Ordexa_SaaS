import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    const languages = Object.fromEntries(
        routing.locales.map((locale) => [locale, absoluteUrl(`/${locale}`)])
    );

    return routing.locales.map((locale) => ({
        url: absoluteUrl(`/${locale}`),
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: locale === routing.defaultLocale ? 1 : 0.9,
        alternates: {
            languages: {
                ...languages,
                "x-default": absoluteUrl(`/${routing.defaultLocale}`),
            },
        },
    }));
}
