import { BriefcaseBusiness } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import OfficeLoginForm from "@/components/auth/office-login-form";

const NOTICES = {
  reset: "Your password has been reset. Sign in with the new password.",
  changed: "Password changed. Please sign in again with the new password.",
};

export default async function OfficeLoginPage({ searchParams }) {
  const { notice } = await searchParams;
  return (
    <AuthCard icon={BriefcaseBusiness} title="Office Login" description="Sign in with your staff email and password.">
      <OfficeLoginForm notice={NOTICES[notice]} />
    </AuthCard>
  );
}
