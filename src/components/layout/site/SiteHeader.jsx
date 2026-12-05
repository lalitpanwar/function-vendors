"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Search, UserRound } from "lucide-react";
import { toast } from "sonner";

import { customerLogoutAction } from "@/actions/marketplace/customer-logout.action";
import { marketplaceNavigation } from "@/data/navigation/marketplace.navigation";
import { LOGIN_OPTIONS } from "@/data/login-options";
import { Button } from "@/components/ui/button";
import { LazyCustomerAuthDialog as CustomerAuthDialog } from "@/components/marketplace/LazyCustomerAuthDialog";
import { brandButton } from "@/components/marketplace/brand-button";
import { ROUTES } from "@/lib/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, getInitials } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandLogo } from "./BrandLogo";

function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function CreditMeter({ creditStatus }) {
  return (
    <div className="space-y-1.5 px-2 py-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground">Contacts today</span>
        <span className="text-muted-foreground">
          {creditStatus.remaining} / {creditStatus.limit} left
        </span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: creditStatus.limit }).map((_, i) => (
          <span
            key={i}
            className={cn("h-1.5 flex-1 rounded-full", i < creditStatus.remaining ? "bg-foreground" : "bg-muted")}
          />
        ))}
      </div>
    </div>
  );
}

function AccountMenuItems({ creditStatus, onLoggedOut }) {
  return (
    <>
      {creditStatus && (
        <>
          <DropdownMenuLabel className="p-0">
            <CreditMeter creditStatus={creditStatus} />
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
        </>
      )}
      <DropdownMenuItem asChild>
        <Link href={ROUTES.marketplace.myContacts} prefetch={false}>
          <UserRound />
          My Contacts
        </Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        onSelect={async (e) => {
          e.preventDefault();
          await customerLogoutAction();
          onLoggedOut();
        }}
      >
        <LogOut />
        Log out
      </DropdownMenuItem>
    </>
  );
}

export default function SiteHeader({ isCustomerLoggedIn = false, customerName = null, creditStatus = null }) {
  const [open, setOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  function handleVerified() {
    router.refresh();
  }

  function handleLoggedOut() {
    toast.success("You've been logged out.");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex">
          {marketplaceNavigation.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-ink"
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isCustomerLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className={brandButton({ variant: "outline", size: "sm", className: "gap-2 pr-3.5 pl-1 hover:translate-y-0" })}>
                  <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-[11px] font-bold text-background">
                    {getInitials(customerName)}
                  </span>
                  <span className="hidden max-w-28 truncate sm:inline">{customerName || "My Account"}</span>
                  {creditStatus && (
                    <span className="rounded-full bg-secondary px-1.5 text-[11px] font-bold text-foreground">
                      {creditStatus.remaining} left
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <AccountMenuItems creditStatus={creditStatus} onLoggedOut={handleLoggedOut} />
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            // The user icon opens a small menu first, so the visitor sees what they are
            // about to do ("I need a service" -> phone + OTP login) before the popup.
            // Professionals sign in or register from the footer.
            // modal={false} so the OTP dialog can open cleanly from the menu.
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Login"
                  className={brandButton({ variant: "outline", size: "icon", className: "rounded-full shadow-md" })}
                >
                  <UserRound />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 p-1.5">
                <DropdownMenuItem onSelect={() => setAuthDialogOpen(true)} className="items-start gap-3 rounded-lg p-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                    <Search className="size-4" />
                  </span>
                  <span className="space-y-0.5">
                    <span className="block font-semibold text-foreground">{LOGIN_OPTIONS.customer.title}</span>
                    <span className="block text-xs text-muted-foreground">{LOGIN_OPTIONS.customer.description}</span>
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button className={brandButton({ variant: "ghost", size: "icon", className: "md:hidden" })}>
                <Menu />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="theme-marketplace">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <BrandLogo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {marketplaceNavigation.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-3 text-sm font-medium",
                        active ? "bg-secondary text-foreground" : "text-foreground hover:bg-muted"
                      )}
                    >
                      {item.title}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-4 space-y-2 border-t px-4 pt-4">
                {!isCustomerLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setAuthDialogOpen(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:bg-muted"
                  >
                    <UserRound className="size-4 shrink-0" />
                    <span>
                      <span className="block text-sm font-semibold">{LOGIN_OPTIONS.customer.title}</span>
                      <span className="block text-xs text-muted-foreground">{LOGIN_OPTIONS.customer.description}</span>
                    </span>
                  </button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <CustomerAuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} onVerified={handleVerified} />
    </header>
  );
}
