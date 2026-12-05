import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProfileCard } from "@/components/shared/ProfileCard";
import { ROUTES } from "@/lib/routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StaffAccountSecurity } from "@/components/account/StaffAccountSecurity";
import { findUserWithRoles } from "@/repositories/user/user.repository";

export default async function ManageProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(ROUTES.auth.login);
  }

  const user = await findUserWithRoles(session.user.id);
  if (!user) {
    redirect(ROUTES.auth.login);
  }

  const roleLabel = user.roles.length ? user.roles.map((userRole) => userRole.role.displayName).join(", ") : "Staff";

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Your account details" />

      <ProfileCard
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatarUrl: user.avatarUrl,
        }}
        roleLabel={roleLabel}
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
          <StaffAccountSecurity email={user.email} emailVerified={Boolean(user.emailVerifiedAt)} />
        </CardContent>
      </Card>
    </div>
  );
}
