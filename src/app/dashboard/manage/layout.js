import DashboardShell from "@/components/layout/dashboard/DashboardShell";
import { AREAS } from "@/components/layout/dashboard/areas";

export default function ManageLayout({ children }) {
  return <DashboardShell area={AREAS.MANAGE}>{children}</DashboardShell>;
}
