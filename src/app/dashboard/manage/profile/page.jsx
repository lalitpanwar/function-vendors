import { redirect } from "next/navigation";
import { ShieldCheck, TriangleAlertIcon } from "lucide-react";

import { auth } from "@/auth";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProfileCard } from "@/components/shared/ProfileCard";
import { findEmployeeById, findEmployeeByUserID } from "@/repositories/employee/employee.repository";
import { ROUTES } from "@/lib/routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StaffAccountSecurity } from "@/components/account/StaffAccountSecurity";

export default async function ManageProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(ROUTES.auth.login);
  }

  const own = await findEmployeeByUserID(session.user.id);
  if (!own) {
    // Every staff account is supposed to have a matching Employee record —
    // if this ever fires, it's a data problem (e.g. a broken seed), not a
    // normal "not logged in" case, so say so plainly instead of silently
    // redirecting (which middleware would otherwise bounce to /manage/dashboard
    // with no explanation, making the missing record invisible).
    return (
      <div className="space-y-6">
        <PageHeader title="My Profile" />
        <EmptyState
          icon={<TriangleAlertIcon className="size-5" />}
          title="No staff record found for your account"
          description="Your login works, but there's no Employee record linked to it, so there's no profile to show. Ask a Super Admin to check your account."
        />
      </div>
    );
  }

  const employee = await findEmployeeById(own.id);
  const roleLabel = employee.user?.roles?.length
    ? employee.user.roles.map((userRole) => userRole.role.displayName).join(", ")
    : "Staff";

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Your account details" />

      <ProfileCard
        user={{
          id: employee.userId,
          name: employee.user?.name,
          email: employee.user?.email,
          phone: employee.user?.phone,
          avatarUrl: employee.user?.avatarUrl,
        }}
        roleLabel={roleLabel}
        code={employee.employeeCode}
        phoneEditable
        emailEditable={false}
        revalidatePathValue={ROUTES.manage.profile}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5" />
            Account security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <StaffAccountSecurity email={employee.user?.email} emailVerified={Boolean(employee.user?.emailVerifiedAt)} />
        </CardContent>
      </Card>
    </div>
  );
}
