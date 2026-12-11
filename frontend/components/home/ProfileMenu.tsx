"use client";

import { useLocale } from "next-intl";
import { LayoutDashboard, LogOut, User } from "lucide-react";

import { useAuth } from "@/providers/auth-provider";
import { useLogout } from "@/hooks/useAuthMutations";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import Image from "next/image";

const LABELS = {
    en: {
        login: "Login",
        profileMenu: "Profile menu",
        dashboard: "Dashboard",
        profile: "My Profile",
        logout: "Logout",
    },
    bn: {
        login: "লগইন",
        profileMenu: "প্রোফাইল মেনু",
        dashboard: "ড্যাশবোর্ড",
        profile: "আমার প্রোফাইল",
        logout: "লগআউট",
    },
};

interface ProfileMenuProps {
    compact?: boolean;
}

export function ProfileMenu({ compact = false }: ProfileMenuProps) {
    const locale = useLocale();
    const labels = LABELS[locale as keyof typeof LABELS] ?? LABELS.en;

    const { user, isLoading, isAuthenticated } = useAuth();
    const logout = useLogout();

    if (isLoading) {
        return (
            <div
                aria-hidden
                className={cn(
                    "animate-pulse rounded-full bg-muted",
                    compact ? "size-8" : "size-9"
                )}
            />
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <Button
                asChild
                size={compact ? "sm" : "default"}
                className="rounded-full whitespace-nowrap px-4 bg-orange-500"
            >
                <Link href="/auth/login">{labels.login}</Link>
            </Button>
        );
    }

    const initial =
        user.name?.trim().charAt(0).toUpperCase() ||
        user.email.trim().charAt(0).toUpperCase();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={labels.profileMenu}
                    className={cn(
                        "relative cursor-pointer flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold text-foreground outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                        compact ? "size-8" : "size-9"
                    )}
                >
                    {user.profilePic ? (
                        <Image
                            src={user.profilePic}
                            alt={user.name}
                            className="size-full object-cover"
                            width={20}
                            height={20}
                        />
                    ) : (
                        <span className="flex size-full items-center justify-center bg-orange-500 text-primary-foreground">
                            {initial}
                        </span>
                    )}
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="truncate text-sm font-medium text-foreground">
                        {user.name}
                    </span>
                    <span className="truncate text-xs font-normal">
                        {user.email}
                    </span>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                    <Link href="/dashboard" prefetch={false} className="cursor-pointer">
                        <LayoutDashboard />
                        {labels.dashboard}
                    </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                    <Link href="/profile" prefetch={false} className="cursor-pointer">
                        <User />
                        {labels.profile}
                    </Link>
                </DropdownMenuItem>

                <DropdownMenuItem
                    variant="destructive"
                    disabled={logout.isPending}
                    onSelect={(event) => {
                        event.preventDefault();
                        logout.mutate();
                    }}
                    className="cursor-pointer"
                >
                    <LogOut />
                    {labels.logout}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}