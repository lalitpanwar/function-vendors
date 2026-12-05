import { PageSection } from "@/components/shared/PageSection";
import CreateUserForm from "@/components/users/CreateUserForm";
import { requirePagePermission } from "@/lib/rbac";

export default async function CreateUserPage() {
  await requirePagePermission("MANAGE_USERS");

  return (
    <PageSection title="New User" description="Create a new user account">
      <CreateUserForm />
    </PageSection>
  );
}
