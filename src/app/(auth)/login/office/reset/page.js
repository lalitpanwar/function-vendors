import Link from "next/link";
import { KeyRound, TriangleAlertIcon } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import ResetPasswordForm from "@/components/auth/reset-password.form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { checkPasswordResetLink } from "@/services/auth/staff-account-email.service";

export const metadata = { title: "Set a new password | Function Vendors" };

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;
  // Only checks the link — it's used up when the new password is saved.
  const link = await checkPasswordResetLink(token);

  return (
    <AuthCard icon={KeyRound} title="Set a new password" description="Choose a password you don't use anywhere else.">
      {link.valid ? (
        <ResetPasswordForm token={token} email={link.email} />
      ) : (
        <div className="space-y-4">
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertDescription>{link.error}</AlertDescription>
          </Alert>
          <Button asChild className="w-full">
            <Link href={ROUTES.auth.forgotPassword}>Get a new link</Link>
          </Button>
        </div>
      )}
    </AuthCard>
  );
}
