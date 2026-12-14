"use client";

import { useState, useEffect } from "react";
import { ThemeToggle } from "../ui/ThemeToggle";
import { LocaleSwitcher } from "../ui/LocaleSwitcher";
import { ProfileMenu } from "../home/ProfileMenu";
import Logo from "./Logo";

export function NavWithoutMenu() {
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
                <Logo showText size="md" />

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center gap-2">
                    <ThemeToggle />
                    <LocaleSwitcher />
                    <ProfileMenu />
                </div>

                {/* Mobile Actions */}
                <div className="flex items-center gap-2 md:hidden">
                    <ProfileMenu compact />
                </div>
            </nav>
        </header>
    );
}
