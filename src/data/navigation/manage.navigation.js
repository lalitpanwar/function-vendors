import { ROUTES } from "@/lib/routes";
import { LayoutDashboard, Users, Shield } from "lucide-react";

// Items with a `permission` are only shown to staff whose role grants that
// Permission (see getAreaNavigation) — items without one are visible to
// every signed-in staff member. Groups left empty are hidden.
// Vendor pages (list, form, CSV import) get added here as they are built.
export const manageNavigation = [
  {
    title: "Home",
    items: [
      {
        title: "Overview",
        href: ROUTES.manage.overview,
        icon: LayoutDashboard,
      },
    ],
  },

  {
    title: "Admin",
    items: [
      {
        title: "Users",
        href: ROUTES.manage.users,
        icon: Users,
        permission: "MANAGE_USERS",
      },
      {
        title: "Roles & Permissions",
        href: ROUTES.manage.roles,
        icon: Shield,
        permission: "MANAGE_ROLES",
      },
    ],
  },
];
