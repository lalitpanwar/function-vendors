import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";

// No combined chooser screen — each account type signs in through its own
// direct page (see proxy.js, which already routes protected-route redirects
// to the correct one). This bare /login is only reached via a stray direct
// link, so it just forwards to the staff login.
export default function LoginPage() {
  redirect(ROUTES.auth.loginOffice);
}
