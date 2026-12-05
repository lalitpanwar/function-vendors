"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { enIN, hi } from "date-fns/locale";
import { Bell, LogOut, Search, UserRound } from "lucide-react";

import { logoutAction } from "@/actions/auth/logout.action";
import { markNotificationsReadAction } from "@/actions/notification/mark-notifications-read.action";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { cn, formatRoleLabels, getInitials } from "@/lib/utils";
import { AREAS, AREA_HOME, AREA_LABEL, AREA_PROFILE } from "./areas";
import { CommandMenu } from "./CommandMenu";
import { getAreaNavigation } from "./navigation";

export function DashboardHeader({ area, user, permissions = [], notifications: bell = { items: [], unreadCount: 0 } }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang } = useLanguage();
  // Everything created up to this moment counts as read once "Mark all as
  // read" is clicked — instant feedback, and anything newer that arrives on
  // a later refresh still shows as unread.
  const [readUpTo, setReadUpTo] = React.useState(null);
  const notifications = bell.items.map((n) => ({
    ...n,
    read: n.isRead || (readUpTo !== null && new Date(n.createdAt) <= readUpTo),
  }));

  const isProfessional = area === AREAS.PROFESSIONAL;
  const navigation = getAreaNavigation(area, permissions);
  const current = navigation.flatMap((group) => group.items).find((item) => pathname.startsWith(item.href));
  const currentTitle = current ? (current.titleKey ? t(current.titleKey) : current.title) : t("nav.dashboard");
  const unreadCount = readUpTo === null ? bell.unreadCount : notifications.filter((n) => !n.read).length;
  const userLabel = user?.name || user?.email || user?.phone || "Account";

  const markAllRead = async () => {
    setReadUpTo(new Date());
    await markNotificationsReadAction();
    router.refresh();
  };
  const timeAgo = (date) =>
    formatDistanceToNow(new Date(date), { addSuffix: true, locale: lang === "hi" ? hi : enIN });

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
                  Hathodi
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {isProfessional ? t("area.professional") : AREA_LABEL[area]}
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
          {/* Professionals get a language switch that's always on screen
              (many prefer Hindi); staff get page search instead. */}
          {isProfessional ? (
            <LanguageToggle />
          ) : (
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
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative rounded-full">
                <Bell className="size-[1.15rem]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
                <span className="sr-only">{t("header.notifications")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(20rem,calc(100vw-2rem))]">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>{t("header.notifications")}</span>
                {unreadCount > 0 && <Badge variant="secondary">{t("header.newCount", { count: unreadCount })}</Badge>}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-2 py-6 text-center text-sm text-muted-foreground">{t("header.noNotifications")}</p>
                ) : (
                  notifications.map((n) => (
                    <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5 py-2 whitespace-normal">
                      <div className="flex w-full items-center gap-2">
                        <span className={cn("size-1.5 rounded-full", n.read ? "bg-transparent" : "bg-primary")} />
                        <span className="text-sm font-medium">{n.title}</span>
                      </div>
                      <span className="pl-3.5 text-xs whitespace-pre-line text-muted-foreground">{n.message}</span>
                      <span className="pl-3.5 text-[11px] text-muted-foreground/70">{timeAgo(n.createdAt)}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </div>
              {unreadCount > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="justify-center text-sm font-medium"
                    onSelect={(e) => {
                      e.preventDefault();
                      markAllRead();
                    }}
                  >
                    {t("header.markAllRead")}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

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
                  {!isProfessional && formatRoleLabels(user.roles) && (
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

      {!isProfessional && <CommandMenu navigation={navigation} />}
    </header>
  );
}

export default DashboardHeader;
