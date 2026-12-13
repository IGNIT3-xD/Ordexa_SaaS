"use client"

import {
  Archive,
  Building2,
  ClipboardList,
  CreditCard,
  Megaphone,
  LayoutDashboard,
  Package,
  Settings2,
  ShieldAlert,
  Truck,
  type LucideIcon,
  Menu,
  Cog,
} from "lucide-react"
import { useTranslations } from "next-intl"

import BranchedMenu, { type BranchedMenuItem } from "./BranchedMenu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { usePathname, useRouter } from "@/i18n/navigation"
import { useMyBusinessList } from "@/hooks/useBusinessMutations" // 🚨 Import this

interface NavChild {
  title: string
  url: string
  icon: LucideIcon
}

interface NavSection {
  title: string
  icon: LucideIcon
  children: NavChild[]
}

export function NavMain() {
  const t = useTranslations("Sidebar")
  const router = useRouter()
  const pathname = usePathname()
  const { state, isMobile } = useSidebar()
  const { data: businesses } = useMyBusinessList()

  const segments = pathname.split("/").filter(Boolean)
  const dashboardIndex = segments.indexOf("dashboard")

  // Safely extract businessId, ignoring static routes
  const UNSCOPED_DASHBOARD_SEGMENTS = new Set(["businesses", "integrations"])
  let businessId = undefined

  if (dashboardIndex !== -1 && segments[dashboardIndex + 1]) {
    const candidate = segments[dashboardIndex + 1]
    if (!UNSCOPED_DASHBOARD_SEGMENTS.has(candidate)) {
      businessId = candidate
    }
  }

  // Fallback to the first business if we are on a global route
  if (!businessId && businesses && businesses.length > 0) {
    businessId = businesses[0].id
  }

  const scoped = (path: string) => {
    if (!businessId) return path
    // Since we now pass paths like "/products", we just append it
    return `/dashboard/${businessId}${path}`
  }

  const sections: NavSection[] = [
    {
      title: t("menu"),
      icon: Menu,
      children: [
        { title: t("dashboard"), url: scoped(""), icon: LayoutDashboard },
        { title: t("productsInventory"), url: scoped("/products"), icon: Package },
        { title: t("archive"), url: scoped("/archive"), icon: Archive },
        { title: t("ordersSubmissions"), url: scoped("/orders"), icon: ClipboardList },
        { title: t("shipmentsCourier"), url: scoped("/shipments"), icon: Truck },
        { title: t("fraudChecker"), url: scoped("/fraud-checker"), icon: ShieldAlert },
      ],
    },
    {
      title: t("settingsProfile"),
      icon: Settings2,
      children: [
        { title: t("manageBusinessSettings"), url: scoped("/settings"), icon: Cog },
        { title: t("billingsSubscriptions"), url: scoped("/billing"), icon: CreditCard },
        { title: t("myBusinesses"), url: "/dashboard/businesses", icon: Building2 },
      ],
    },
  ]

  const activeUrl =
    sections
      .flatMap((section) => section.children)
      .filter(
        (child) =>
          pathname === child.url || pathname.startsWith(`${child.url}/`)
      )
      .sort((a, b) => b.url.length - a.url.length)[0]?.url ?? ""

  // Collapsed sidebar: show section icons with a dropdown of their children.
  if (state === "collapsed" && !isMobile) {
    return (
      <SidebarGroup className="py-2">
        <SidebarMenu>
          {sections.map((section) => {
            const SectionIcon = section.icon
            return (
              <SidebarMenuItem key={section.title}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton tooltip={section.title}>
                      <SectionIcon />
                      <span>{section.title}</span>
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side={isMobile ? "bottom" : "right"}
                    align="start"
                    sideOffset={6}
                    className="min-w-52"
                  >
                    {section.children.map((child) => {
                      const ChildIcon = child.icon
                      return (
                        <DropdownMenuItem
                          key={child.url}
                          onClick={() => router.push(child.url)}
                          className="gap-2"
                        >
                          <ChildIcon />
                          <span>{child.title}</span>
                        </DropdownMenuItem>
                      )
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroup>
    )
  }

  const items: BranchedMenuItem[] = sections.map((section) => ({
    label: section.title,
    children: section.children.map((child) => ({
      value: child.url,
      label: child.title,
      icon: <child.icon className="size-4" />,
    })),
  }))

  return (
    <SidebarGroup className="py-2">
      <BranchedMenu
        items={items}
        defaultOpen={sections.map((_, index) => index)}
        defaultActive={activeUrl}
        activeValue={activeUrl}
        onSelect={(value) => router.push(value)}
        color="var(--sidebar-foreground)"
        accentColor="var(--sidebar-primary)"
        lineColor="var(--sidebar-border)"
        width={256}
        rowHeight={36}
        indent={40}
        trunk={14}
        radius={10}
        lineWidth={1.5}
        fontSize={14}
        drawDuration={400}
        foldDuration={300}
      />
    </SidebarGroup>
  )
}