"use client";
import Link from "next/link";
import { Hammer } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useT } from "@/components/i18n/LanguageProvider";
import SidebarNavItem from "./SidebarNavItem";
import { SidebarUserMenu } from "./SidebarUserMenu";
import { AREAS, AREA_HOME, AREA_LABEL } from "./areas";
import { getAreaNavigation } from "./navigation";

export default function DashboardSidebar({ area, user, permissions = [] }) {
  const t = useT();
  const navigation = getAreaNavigation(area, permissions);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={AREA_HOME[area] ?? "/"}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-logo text-white shadow-sm">
                  <Hammer className="size-4 -rotate-12" strokeWidth={2.4} />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-semibold">Hathodi</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {area === AREAS.PROFESSIONAL ? t("area.professional") : (AREA_LABEL[area] ?? "")}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navigation.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.titleKey ? t(group.titleKey) : group.title}</SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarNavItem key={item.href} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarUserMenu user={user} area={area} />
      </SidebarFooter>
    </Sidebar>
  );
}
