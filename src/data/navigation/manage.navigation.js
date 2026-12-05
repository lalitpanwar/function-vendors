import { ROUTES } from "@/lib/routes";
import { LayoutDashboard, Users, Shield, Store, CirclePlus, History } from "lucide-react";

// Items with a `permission` are only shown to staff whose role grants that
// Permission (see getAreaNavigation) — items without one are visible to
// every signed-in staff member. Groups left empty are hidden.
// CSV import joins the Vendors group when it is built.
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
    title: "Vendors",
    items: [
      {
        title: "All Vendors",
        href: ROUTES.manage.vendors,
        icon: Store,
        permission: "MANAGE_VENDORS",
      },
      {
        title: "Add Vendor",
        href: ROUTES.manage.vendorNew,
        icon: CirclePlus,
        permission: "MANAGE_VENDORS",
      },
      {
        title: "Change Log",
        href: ROUTES.manage.activity,
        icon: History,
        permission: "MANAGE_VENDORS",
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
