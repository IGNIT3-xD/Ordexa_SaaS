"use client"

import { useTranslations } from "next-intl"
import { ChevronsUpDown, Plus, Check } from "lucide-react"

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
import { Skeleton } from "@/components/ui/skeleton"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { useMyBusinessList } from "@/hooks/useBusinessMutations"
import { setLastBusinessId } from "@/lib/last-business"

export function BussinessSwitcher() {
    const t = useTranslations("Sidebar")
    const { isMobile } = useSidebar()
    const router = useRouter()
    const pathname = usePathname()
    const { data, isLoading } = useMyBusinessList()

    const businesses = data ?? []
    const segments = pathname.split("/").filter(Boolean)
    const dashboardIndex = segments.indexOf("dashboard")
    const currentId = dashboardIndex !== -1 ? segments[dashboardIndex + 1] : undefined
    const activeBusiness = businesses.find((business) => business.id === currentId) ?? businesses[0]

    // ── Loading State ────────────────────────────────────────────
    if (isLoading) {
        return (
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton size="lg" disabled>
                        <Skeleton className="size-8 rounded-lg" />
                        <div className="grid flex-1 gap-1.5">
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-2.5 w-16" />
                        </div>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        )
    }

    // ── No Business State → Redirect to Onboarding ───────────────
    if (!activeBusiness) {
        return (
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild size="lg">
                        <Link href="/onboarding">
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg border bg-background">
                                <Plus className="size-4" />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{t("createBusiness")}</span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {t("noBusinesses")}
                                </span>
                            </div>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        )
    }

    // ── Main Switcher ────────────────────────────────────────────
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            tooltip={activeBusiness.name}
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
                                {activeBusiness.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{activeBusiness.name}</span>
                                <span className="truncate text-xs capitalize text-muted-foreground">
                                    {t(activeBusiness.role.toLowerCase() as "owner" | "manager" | "staff")}
                                </span>
                            </div>
                            <ChevronsUpDown className="ml-auto" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        align="start"
                        side={isMobile ? "bottom" : "right"}
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="text-xs text-muted-foreground">
                            {t("business")}
                        </DropdownMenuLabel>

                        {businesses.map((business) => {
                            const isActive = business.id === activeBusiness.id
                            return (
                                <DropdownMenuItem
                                    key={business.id}
                                    onSelect={() => {
                                        setLastBusinessId(business.id)
                                        router.push(`/dashboard/${business.id}`)
                                    }}
                                    className="gap-2 p-2 cursor-pointer"
                                >
                                    <div className="flex size-6 items-center justify-center rounded-md border text-xs font-semibold">
                                        {business.name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="truncate flex-1">{business.name}</span>
                                    {isActive && <Check className="size-4 text-orange-500 shrink-0" />}
                                </DropdownMenuItem>
                            )
                        })}

                        <DropdownMenuSeparator />

                        <DropdownMenuItem asChild className="gap-2 p-2 cursor-pointer">
                            <Link href="/dashboard/businesses">
                                <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                                    <Plus className="size-4" />
                                </div>
                                <span className="font-medium text-muted-foreground">
                                    {t("createBusiness")}
                                </span>
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}