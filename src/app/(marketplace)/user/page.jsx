import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";

// Old dev route that rendered the staff "Create User" form on the public
// site. The real, login-gated page lives in the manage panel.
export default function UserPage() {
  redirect(ROUTES.manage.userCreate);
}
