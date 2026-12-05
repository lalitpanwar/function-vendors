import { LayoutDashboard, ListChecks, UserRound } from "lucide-react";
import { ROUTES } from "@/lib/routes";

export const professionalNavigation = [
  {
    title: "General",
    titleKey: "nav.general",
    items: [
      {
        title: "Overview",
        titleKey: "nav.overview",
        href: ROUTES.professional.overview,
        icon: LayoutDashboard,
      },
      {
        title: "My Profile",
        titleKey: "nav.profile",
        href: ROUTES.professional.profile,
        icon: UserRound,
      },
    ],
  },

  {
    title: "Work",
    titleKey: "nav.work",
    items: [
      {
        title: "Leads",
        titleKey: "nav.leads",
        href: ROUTES.professional.leads,
        icon: ListChecks,
      },
    ],
  },
];
