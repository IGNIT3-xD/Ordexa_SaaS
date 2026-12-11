"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { Code2, Menu, X } from "lucide-react";
import { ThemeToggle } from "../ui/ThemeToggle";
import { LocaleSwitcher } from "../ui/LocaleSwitcher";
import Link from "next/link";
import { ProfileMenu } from "../home/ProfileMenu";

export function NavWithoutMenu() {
    const locale = useLocale();

    // Hydration-safe "is mounted" without setState-in-effect.
    const mounted = useSyncExternalStore(
        () => () => { },
        () => true,
        () => false
    );
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 16);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled
                ? "bg-background/10 py-4 backdrop-blur-md"
                : "bg-transparent py-5"
                }`}
        >
            <nav className="mx-auto flex w-full main-layout items-center justify-between">
                {/* Logo */}
                <Link
                    href={`/${locale}`}
                    aria-label="Go to homepage"
                    className="flex items-center gap-2 text-foreground"
                >
                    <Code2 size={25} strokeWidth={2.2} color="#FF6900" />
                    <span className="text-sm font-bold font-raleway tracking-tight">
                        Ordexa
                    </span>
                </Link>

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
        </header>
    );
}
