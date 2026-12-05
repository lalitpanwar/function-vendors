import { BriefcaseBusiness } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import OfficeLoginForm from "@/components/auth/office-login-form";

export default function OfficeLoginPage() {
  return (
    <AuthCard icon={BriefcaseBusiness} title="Office Login" description="Sign in with your staff email and password.">
      <OfficeLoginForm />
    </AuthCard>
  );
}
