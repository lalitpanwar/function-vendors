"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Search, UserRound } from "lucide-react";

import { logoutAction } from "@/actions/auth/logout.action";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRoleLabels, getInitials } from "@/lib/utils";
import { SITE_NAME } from "@/lib/seo";
import { AREA_HOME, AREA_LABEL, AREA_PROFILE } from "./areas";
import { CommandMenu } from "./CommandMenu";
import { getAreaNavigation } from "./navigation";

export function DashboardHeader({ area, user, permissions = [] }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const navigation = getAreaNavigation(area, permissions);
  const current = navigation.flatMap((group) => group.items).find((item) => pathname.startsWith(item.href));
  const currentTitle = current ? (current.titleKey ? t(current.titleKey) : current.title) : t("nav.dashboard");
  const userLabel = user?.name || user?.email || user?.phone || "Account";


  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="flex w-full items-center gap-2 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb className="hidden sm:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={AREA_HOME[area] ?? "/"}>
                  {SITE_NAME}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {AREA_LABEL[area]}
                  </span>
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <span className="truncate text-sm font-semibold sm:hidden">{currentTitle}</span>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            className="relative h-9 w-9 p-0 sm:w-56 sm:justify-start sm:px-3 sm:py-2"
            onClick={() => document.dispatchEvent(new CustomEvent("open-command-menu"))}
          >
            <Search className="size-4 shrink-0" />
            <span className="hidden text-muted-foreground sm:inline-flex">Search pages...</span>
            <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground select-none sm:flex">
              <span>Ctrl</span>K
            </kbd>
          </Button>

          <ThemeToggle />

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="size-8">
                    {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={userLabel} /> : null}
                    <AvatarFallback>{getInitials(userLabel)}</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Account</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate text-sm font-medium">{userLabel}</span>
                  {formatRoleLabels(user.roles) && (
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {formatRoleLabels(user.roles)}
                    </span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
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
          )}
        </div>
      </div>

      <CommandMenu navigation={navigation} />
    </header>
  );
}

export default DashboardHeader;
