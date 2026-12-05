import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { getLiveAccess } from "@/lib/rbac";
import { AccountBlockedScreen } from "./AccountBlockedScreen";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";

export default async function DashboardShell({ area, children }) {
  const cookieStore = await cookies();
  const session = await auth();

  // Open (with labels) unless the person collapsed it themselves.
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  // Session JWT only carries id/name/email/phone/roles (refreshed at
  // sign-in) — name and avatarUrl can change in-app, so both are read fresh
  // here instead of trusting the token. Permissions come from the roles in
  // the DB right now (not the JWT), so a disabled account loses access on
  // its next page load.
  const { user: dbUser, permissions, expired } = await getLiveAccess();
  const user = session?.user
    ? { ...session.user, name: dbUser?.name ?? session.user.name, avatarUrl: dbUser?.avatarUrl ?? null }
    : null;

  // The admin panel is English-only.
  const lang = "en";

  if (session?.user && expired) {
    return <AccountBlockedScreen kind="expired" lang={lang} />;
  }
  if (session?.user && (!dbUser || !dbUser.isActive)) {
    return <AccountBlockedScreen kind="disabled" lang={lang} />;
  }

  return (
    <LanguageProvider lang={lang}>
      <SidebarProvider defaultOpen={defaultOpen}>
        <DashboardSidebar area={area} user={user} permissions={permissions} />
        <SidebarInset className="min-w-0">
          <DashboardHeader area={area} user={user} permissions={permissions} />
          {/* min-w-0 overrides flex's default min-width:auto — without it a wide
              table forces this whole flex column (and the page) wider instead
              of scrolling inside its own container. */}
          <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </LanguageProvider>
  );
}
