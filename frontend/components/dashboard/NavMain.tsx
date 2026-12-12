"use client"

import {
  Building2,
  ClipboardList,
  CreditCard,
  Megaphone,
  LayoutDashboard,
  Package,
  Settings2,
  ShieldAlert,
  Truck,
  User,
  type LucideIcon,
  Menu,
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

  const segments = pathname.split("/").filter(Boolean)
  const dashboardIndex = segments.indexOf("dashboard")
  const businessId = dashboardIndex !== -1 ? segments[dashboardIndex + 1] : undefined
  const scoped = (path: string) =>
    businessId ? `/dashboard/${businessId}${path === "/dashboard" ? "" : path}` : path

  const sections: NavSection[] = [
    {
      title: t("menu"),
      icon: Menu,
      children: [
        { title: t("dashboard"), url: scoped("/dashboard"), icon: LayoutDashboard },
        { title: t("productsInventory"), url: scoped("/dashboard/products"), icon: Package },
        { title: t("ordersSubmissions"), url: scoped("/dashboard/orders"), icon: ClipboardList },
        { title: t("shipmentsCourier"), url: scoped("/dashboard/shipments"), icon: Truck },
        { title: t("fraudChecker"), url: scoped("/dashboard/fraud-checker"), icon: ShieldAlert },
      ],
    },
    {
      title: t("settingsProfile"),
      icon: Settings2,
      children: [
        { title: t("addFacebookPage"), url: scoped("/dashboard/facebook-page"), icon: Megaphone },
        { title: t("billingsSubscriptions"), url: scoped("/dashboard/billing"), icon: CreditCard },
        { title: t("myBusinesses"), url: scoped("/dashboard/businesses"), icon: Building2 },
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
