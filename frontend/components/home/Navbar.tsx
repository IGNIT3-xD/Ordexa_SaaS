"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { Menu, X } from "lucide-react";

import GooeyNav from "../ui/GooeyNav";
import { ThemeToggle } from "../ui/ThemeToggle";
import { LocaleSwitcher } from "../ui/LocaleSwitcher";
import { usePathname, useRouter } from "@/i18n/navigation";
import { ProfileMenu } from "./ProfileMenu";
import Logo from "../shared/Logo";

const NAV_LABELS = {
    en: ["Home", "How It Works", "Testimonials", "Pricing", "Faq"],
    bn: ["হোম", "এটি যেভাবে কাজ করে", "গ্রাহকদের রিভিউ", "মূল্য", "সচরাচর জিজ্ঞাসা"],
};

const SECTIONS = ["hero", "how-it-works", "testimonials", "pricing", "faq"] as const;

type SectionId = (typeof SECTIONS)[number];

export function Navbar() {
    const locale = useLocale();
    const { resolvedTheme } = useTheme();
    const pathname = usePathname();
    const router = useRouter();
    const isHome = pathname === "/" || pathname === "";

    // Hydration-safe "is mounted" without setState-in-effect.
    const mounted = useSyncExternalStore(
        () => () => { },
        () => true,
        () => false
    );
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState<SectionId>("hero");

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 16);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Highlight the section currently in view while on the homepage.
    useEffect(() => {
        if (!isHome) {
            setActiveSection("hero");
            return;
        }

        const elements = SECTIONS.map((id) => document.getElementById(id)).filter(
            (element): element is HTMLElement => element !== null
        );

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

                if (visible[0]) {
                    setActiveSection(visible[0].target.id as SectionId);
                }
            },
            { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
        );

        elements.forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, [isHome]);

    // When landing from another page with a hash, make sure we end up at the section.
    useEffect(() => {
        if (!isHome) return;

        const hash = window.location.hash.replace("#", "");
        if (!hash || !SECTIONS.includes(hash as SectionId)) return;

        const timer = window.setTimeout(() => {
            document.getElementById(hash)?.scrollIntoView({ block: "start" });
        }, 100);

        return () => window.clearTimeout(timer);
    }, [isHome]);

    const labels =
        NAV_LABELS[locale as keyof typeof NAV_LABELS] ?? NAV_LABELS.en;

    const items = SECTIONS.map((section, index) => ({
        label: labels[index],
        href: section === "hero" ? `/${locale}` : `/${locale}/#${section}`,
    }));

    const scrollToSection = (section: SectionId) => {
        const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth";

        if (section === "hero") {
            window.scrollTo({ top: 0, behavior });
            window.history.replaceState(null, "", `/${locale}`);
            return;
        }

        const element = document.getElementById(section);
        if (!element) return;

        element.scrollIntoView({ behavior, block: "start" });
        window.history.replaceState(null, "", `/${locale}/#${section}`);
    };

    const navigateToSection = (event: React.MouseEvent, index: number) => {
        event.preventDefault();
        setMenuOpen(false);

        const section = SECTIONS[index] ?? "hero";

        if (isHome) {
            scrollToSection(section);
            return;
        }

        router.push(section === "hero" ? "/" : `/#${section}`);
    };

    const activeIndex = isHome ? Math.max(0, SECTIONS.indexOf(activeSection)) : 0;

    return (
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled
                ? "bg-background/10 py-4 backdrop-blur-md"
                : "bg-transparent py-5"
                }`}
        >
            <nav className="mx-auto flex w-full main-layout items-center justify-between">
                {/* Logo */}
                <Logo showText size="md" />

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center justify-center shadow-2xs rounded-full">
                    <GooeyNav
                        items={items}
                        activeIndex={activeIndex}
                        onNavigate={navigateToSection}
                        theme={
                            mounted && resolvedTheme === "light" ? "light" : "dark"
                        }
                        color="#FF6900"
                        size="sm"
                        frame
                        particleCount={15}
                        spread={56}
                        animationTime={600}
                        timeVariance={300}
                        gooeyness={0.5}
                        wobble={0.5}
                        hoverEffect
                    />
                </div>

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center gap-2">
                    <ThemeToggle />
                    <LocaleSwitcher />
                    <ProfileMenu />
                </div>

                {/* Mobile Actions */}
                <div className="flex items-center gap-2 md:hidden">
                    <ProfileMenu compact />
                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-navigation"
                        className="flex size-10 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-md transition-colors hover:bg-muted"
                    >
                        {menuOpen ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Dropdown */}
            <div
                id="mobile-navigation"
                className={`absolute left-5 right-5 top-[calc(100%+4px)] origin-top rounded-2xl border border-border bg-background/80 p-5 shadow-xl backdrop-blur-2xl transition-all duration-300 md:hidden ${menuOpen
                    ? "visible translate-y-0 scale-100 opacity-100"
                    : "invisible -translate-y-2 scale-95 opacity-0"
                    }`}
            >
                <div className="flex flex-col gap-1">
                    {items.map((item, index) => (
                        <a
                            key={item.href}
                            href={item.href}
                            onClick={(event) => navigateToSection(event, index)}
                            className="rounded-xl px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                        >
                            {item.label}
                        </a>
                    ))}
                </div>

                <div className="my-4 border-t border-border" />

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <LocaleSwitcher />
                    </div>
                </div>
            </div>
        </header>
    );
}
