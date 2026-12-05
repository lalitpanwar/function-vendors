import { ROUTES } from "@/lib/routes";
import {
  LayoutDashboard,
  Users,
  Shield,
  BriefcaseBusiness,
  UserCog,
  HardHat,
  History,
  Inbox,
  MapPin,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";

// Ordered by how often staff use it: daily professional work first, then
// customers, team, setup data, and admin-only pages last.
//
// Items with a `permission` are only shown to staff whose role grants that
// Permission (see getAreaNavigation) — items without one are visible to
// every signed-in staff member. Groups left empty are hidden.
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
    title: "Professionals",
    items: [
      {
        title: "All Professionals",
        href: ROUTES.manage.professionals,
        icon: HardHat,
        permission: "MANAGE_PROFESSIONALS",
      },
      {
        title: "Verification",
        href: ROUTES.manage.verification,
        icon: ShieldCheck,
        permission: "VERIFY_PROFESSIONALS",
      },
      {
        title: "Reviews",
        href: ROUTES.manage.reviews,
        icon: Star,
        permission: "MANAGE_PROFESSIONALS",
      },
    ],
  },

  {
    title: "Customers",
    items: [
      {
        title: "Leads",
        href: ROUTES.manage.leads,
        icon: Inbox,
      },
    ],
  },

  {
    title: "Team",
    items: [
      {
        title: "Employees",
        href: ROUTES.manage.employees,
        icon: BriefcaseBusiness,
        permission: "MANAGE_EMPLOYEES",
      },
      {
        title: "Managers",
        href: ROUTES.manage.managers,
        icon: UserCog,
        permission: "MANAGE_EMPLOYEES",
      },
    ],
  },

  {
    title: "Setup",
    items: [
      {
        title: "Professions & Services",
        href: ROUTES.manage.professions,
        icon: Wrench,
        permission: "MANAGE_CATALOG",
      },
      {
        title: "Locations",
        href: ROUTES.manage.locations,
        icon: MapPin,
        permission: "MANAGE_LOCATIONS",
      },
    ],
  },

  {
    title: "Admin",
    items: [
      {
        title: "Activity Log",
        href: ROUTES.manage.activity,
        icon: History,
        permission: "VIEW_ACTIVITY_LOG",
      },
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
