import { ROUTES } from "@/lib/routes";
import { BLOG_ENABLED } from "@/lib/sanity/config";

export const marketplaceNavigation = [
  { title: "Home", href: "/" },
  { title: "Find Professionals", href: ROUTES.marketplace.professionals },
  { title: "Cities", href: ROUTES.marketplace.cities },
  ...(BLOG_ENABLED ? [{ title: "Blog", href: ROUTES.marketplace.blog }] : []),
  { title: "About", href: ROUTES.marketplace.about },
];
