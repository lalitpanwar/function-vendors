import { redirect } from "next/navigation";
import { getLiveAccess } from "@/lib/rbac";
import { ROUTES } from "@/lib/routes";

export type Access = { userId: string; userName: string; permissions: string[]; can: (permission: string) => boolean };

/** Typed view of the signed-in staff member's live permissions (see lib/rbac.js). */
export async function getAccess(): Promise<Access | null> {
  const { user, permissions } = await getLiveAccess();
  if (!user?.id) return null;
  const list = permissions as string[];
  return { userId: user.id as string, userName: (user.name as string | null) || "Staff", permissions: list, can: (permission) => list.includes(permission) };
}

/** For pages: the access, or a redirect to the staff login. */
export async function requireAccess(): Promise<Access> {
  const access = await getAccess();
  if (!access) redirect(ROUTES.auth.loginOffice);
  return access;
}
