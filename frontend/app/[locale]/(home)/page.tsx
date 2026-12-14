import { getTranslations } from 'next-intl/server';

import { FAQ } from '@/components/home/FAQ';
import { Features } from '@/components/home/Features';
import { Hero } from '@/components/home/Hero';
import { HowItWorks } from '@/components/home/HowItWorks';
import { Pricing } from '@/components/home/Pricing';
import { Testimonials } from '@/components/home/Testimonials';
import { TrustedBy } from '@/components/home/TrustedBy';
import { absoluteUrl } from '@/lib/site';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Ordexa",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: absoluteUrl(`/${locale}`),
    inLanguage: locale === "bn" ? "bn-BD" : "en-US",
    description: t("description"),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "BDT",
      description: "Free plan with up to 5 orders per month",
    },
    areaServed: {
      "@type": "Country",
      name: "Bangladesh",
    },
  };

  return (
    <main className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <Hero />
      <TrustedBy />
      <HowItWorks />
      <Features />
      <Testimonials />
      <Pricing />
      <FAQ />
    </main>
  );
}
