import { KeyRound } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import ForgotPasswordForm from "@/components/auth/forgot-password.form";

export const metadata = { title: "Forgot password | Function Vendors" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      icon={KeyRound}
      title="Forgot your password?"
      description="Enter your staff email and we'll send you a link to set a new password."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
