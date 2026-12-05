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
import { SITE_NAME } from "@/lib/seo";
import { AREA_HOME, AREA_LABEL } from "./areas";
import { getAreaNavigation } from "./navigation";

export default function DashboardSidebar({ area, user, permissions = [] }) {
  const t = useT();
  const navigation = getAreaNavigation(area, permissions);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b px-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="hover:bg-transparent">
              <Link href={AREA_HOME[area] ?? "/"}>
                <div className="flex aspect-square size-9 items-center justify-center rounded-md bg-logo text-white shadow-sm">
                  <Hammer className="size-4 -rotate-12" strokeWidth={2.4} />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-lg font-bold tracking-tight">{SITE_NAME}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {AREA_LABEL[area] ?? ""}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-1 px-2 py-3">
        {navigation.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel className="px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{group.titleKey ? t(group.titleKey) : group.title}</SidebarGroupLabel>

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
