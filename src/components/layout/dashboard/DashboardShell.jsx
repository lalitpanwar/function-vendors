import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { getLang } from "@/lib/i18n/server";
import { getLiveAccess } from "@/lib/rbac";
import { findProfessionalByUserId } from "@/repositories/professional/professional.repository";
import { getNotificationsForUser } from "@/services/notification/notification.service";
import { AccountBlockedScreen } from "./AccountBlockedScreen";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";
import { AREAS } from "./areas";

export default async function DashboardShell({ area, children }) {
  const cookieStore = await cookies();
  const session = await auth();

  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  // Session JWT only carries id/name/email/phone/roles (refreshed at
  // sign-in) — name and avatarUrl can change in-app (profile edit, photo
  // upload), so both are read fresh here instead of trusting the token.
  // Permissions come from the roles in the DB right now (not the JWT), so a
  // terminated/suspended employee loses access on their next page load.
  const [{ user: dbUser, permissions, expired }, notifications, professional] = await Promise.all([
    getLiveAccess(),
    session?.user ? getNotificationsForUser(session.user.id) : { items: [], unreadCount: 0 },
    session?.user && area === AREAS.PROFESSIONAL ? findProfessionalByUserId(session.user.id) : null,
  ]);
  const user = session?.user
    ? { ...session.user, name: dbUser?.name ?? session.user.name, avatarUrl: dbUser?.avatarUrl ?? null }
    : null;

  // Only the professional side is bilingual (defaults to Hindi); the staff
  // panel always renders English.
  const lang = area === AREAS.PROFESSIONAL ? await getLang() : "en";

  if (session?.user && expired) {
    return <AccountBlockedScreen kind="expired" lang={lang} />;
  }
  if (session?.user && (!dbUser || !dbUser.isActive)) {
    return <AccountBlockedScreen kind={area === AREAS.PROFESSIONAL ? "blocked" : "disabled"} lang={lang} />;
  }
  if (professional?.status === "BLOCKED") {
    return <AccountBlockedScreen kind="blocked" lang={lang} />;
  }

  return (
    <LanguageProvider lang={lang}>
      <SidebarProvider defaultOpen={defaultOpen}>
        <DashboardSidebar area={area} user={user} permissions={permissions} />
        <SidebarInset className="min-w-0">
          <DashboardHeader area={area} user={user} permissions={permissions} notifications={notifications} />
          {/* min-w-0 overrides flex's default min-width:auto — without it a wide
              table forces this whole flex column (and the page) wider instead
              of scrolling inside its own container. */}
          <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </LanguageProvider>
  );
}
