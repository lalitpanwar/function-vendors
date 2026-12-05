import { PageSection } from "@/components/shared/PageSection";
import { getAllRoles } from "@/services/role/get-all-roles.service";
import { getAllPermissions } from "@/services/role/get-all-permissions.service";
import { RolesManager } from "@/components/roles/RolesManager";
import { requirePagePermission } from "@/lib/rbac";

export default async function RolesPage() {
  await requirePagePermission("MANAGE_ROLES");

  const [roles, permissions] = await Promise.all([getAllRoles(), getAllPermissions()]);

  return (
    <PageSection
      title="Roles"
      description={`Staff roles and who's assigned to each. ${roles.length} role(s) total.`}
    >
      <RolesManager roles={roles} permissions={permissions} />
    </PageSection>
  );
}
