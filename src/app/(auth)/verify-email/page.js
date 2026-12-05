import Link from "next/link";
import { MailCheck, MailX } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { verifyStaffEmail } from "@/services/auth/staff-account-email.service";

export const metadata = { title: "Verify email | Function Vendors" };

// Opened from the emailed link: verifies straight away (the link is one-time
// and only marks the address as confirmed, so doing it on open is safe).
export default async function VerifyEmailPage({ searchParams }) {
  const { token } = await searchParams;
  const result = await verifyStaffEmail(token);

  return (
    <AuthCard
      icon={result.success ? MailCheck : MailX}
      title={result.success ? "Email verified" : "Couldn't verify email"}
      description={
        result.success
          ? `${result.data.email} is confirmed for your Function Vendors staff account.`
          : result.message
      }
    >
      <div className="space-y-3">
        <Button asChild className="w-full">
          <Link href={ROUTES.manage.profile}>Go to my profile</Link>
        </Button>
        {!result.success && (
          <p className="text-center text-sm text-muted-foreground">
            You can send a new link from <span className="font-medium text-foreground">My Profile</span>.
          </p>
        )}
      </div>
    </AuthCard>
  );
}
