"use client";

import Link from "next/link";
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";

import { logoutAction } from "@/actions/auth/logout.action";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { formatRoleLabels, getInitials } from "@/lib/utils";
import { AREA_PROFILE } from "./areas";
import { useT } from "@/components/i18n/LanguageProvider";

export function SidebarUserMenu({ user, area }) {
  const t = useT();
  if (!user) return null;

  const label = user.name || user.email || user.phone || "Account";
  const roleLabel = formatRoleLabels(user.roles);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg">
              <Avatar className="size-8">
                {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={label} /> : null}
                <AvatarFallback>{getInitials(label)}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">{label}</span>
                {roleLabel ? (
                  <span className="truncate text-xs text-muted-foreground">
                    {roleLabel}
                  </span>
                ) : null}
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" side="top" className="w-56">
            {AREA_PROFILE[area] && (
              <DropdownMenuItem asChild>
                <Link href={AREA_PROFILE[area]}>
                  <UserRound />
                  {t("header.myProfile")}
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={(e) => {
                e.preventDefault();
                logoutAction();
              }}
            >
              <LogOut />
              {t("header.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
