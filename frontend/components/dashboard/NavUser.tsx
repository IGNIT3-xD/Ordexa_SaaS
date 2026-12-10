"use client"

import { ChevronsUpDown, LogOut } from "lucide-react"
import { useTranslations } from "next-intl"

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher"
import { useAuth } from "@/providers/auth-provider"
import { useLogout } from "@/hooks/useAuthMutations"

export function NavUser() {
    const { isMobile } = useSidebar()
    const { user, isLoading } = useAuth()
    const logout = useLogout()
    const t = useTranslations("Sidebar")

    if (isLoading) {
        return (
            <SidebarMenu>
                <SidebarMenuItem>
                    <div className="flex items-center gap-2 p-2" aria-hidden>
                        <div className="size-8 animate-pulse rounded-lg bg-sidebar-accent" />
                        <div className="grid flex-1 gap-1">
                            <div className="h-3 w-24 animate-pulse rounded bg-sidebar-accent" />
                            <div className="h-2.5 w-32 animate-pulse rounded bg-sidebar-accent" />
                        </div>
                    </div>
                </SidebarMenuItem>
            </SidebarMenu>
        )
    }

    if (!user)
        return null

    const initial =
        user.name?.trim().charAt(0).toUpperCase() ||
        user.email.trim().charAt(0).toUpperCase()

    const avatar = (
        <Avatar className="h-8 w-8 rounded-lg">
            {user.profilePic ? (
                <AvatarImage src={user.profilePic} alt={user.name} />
            ) : null}
            <AvatarFallback className="rounded-lg bg-orange-500 font-semibold text-primary-foreground">
                {initial}
            </AvatarFallback>
        </Avatar>
    )

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            {avatar}
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{user.name}</span>
                                <span className="truncate text-xs">{user.email}</span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                {avatar}
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.name}</span>
                                    <span className="truncate text-xs">{user.email}</span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="flex items-center gap-2 px-1 py-2">
                            <ThemeToggle />
                            <LocaleSwitcher />
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            disabled={logout.isPending}
                            onSelect={(event) => {
                                event.preventDefault()
                                logout.mutate()
                            }}
                            className="cursor-pointer"
                        >
                            <LogOut />
                            {t("logout")}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}
