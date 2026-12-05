import { manageNavigation } from "@/data/navigation/manage.navigation";
import { professionalNavigation } from "@/data/navigation/professional.navigation";
import { AREAS } from "./areas";

const NAVIGATION_BY_AREA = {
  [AREAS.MANAGE]: manageNavigation,
  [AREAS.PROFESSIONAL]: professionalNavigation,
};

/**
 * The area's nav groups, minus items whose required Permission this user's
 * roles don't grant, minus any group left empty. Shared by the sidebar and
 * the header's command menu so both show exactly the same pages.
 */
export function getAreaNavigation(area, permissions = []) {
  return (NAVIGATION_BY_AREA[area] ?? [])
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.permission || permissions.includes(item.permission)),
    }))
    .filter((group) => group.items.length > 0);
}
