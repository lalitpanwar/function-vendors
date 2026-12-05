import DashboardShell from "@/components/layout/dashboard/DashboardShell";
import { AREAS } from "@/components/layout/dashboard/areas";

export default function ProfessionalLayout({ children }) {
  return <DashboardShell area={AREAS.PROFESSIONAL}>{children}</DashboardShell>;
}
