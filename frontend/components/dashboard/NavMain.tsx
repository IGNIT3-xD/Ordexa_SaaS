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

  const sections: NavSection[] = [
    {
      title: t("menu"),
      icon: Menu,
      children: [
        { title: t("dashboard"), url: "/dashboard", icon: LayoutDashboard },
        { title: t("myBusinesses"), url: "/dashboard/businesses", icon: Building2 },
        { title: t("productsInventory"), url: "/dashboard/products", icon: Package },
        { title: t("ordersSubmissions"), url: "/dashboard/orders", icon: ClipboardList },
        { title: t("shipmentsCourier"), url: "/dashboard/shipments", icon: Truck },
        { title: t("fraudChecker"), url: "/dashboard/fraud-checker", icon: ShieldAlert },
      ],
    },
    {
      title: t("settingsProfile"),
      icon: Settings2,
      children: [
        { title: t("myProfile"), url: "/dashboard/profile", icon: User },
        { title: t("addFacebookPage"), url: "/dashboard/facebook-page", icon: Megaphone },
        { title: t("billingsSubscriptions"), url: "/dashboard/billing", icon: CreditCard },
      ],
    },
  ]

  const activeUrl =
    sections
      .flatMap((section) => section.children)
      .find(
        (child) =>
          pathname === child.url || pathname.startsWith(`${child.url}/`)
      )?.url ?? ""

  const defaultOpen = sections.findIndex((section) =>
    section.children.some((child) => child.url === activeUrl)
  )
  const openSection = defaultOpen >= 0 ? defaultOpen : 0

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
        defaultOpen={openSection}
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
