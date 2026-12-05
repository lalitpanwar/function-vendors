"use client";

import { sendEmployeeVerificationAction } from "@/actions/auth/staff-account.action";
import { EmailVerificationRow } from "@/components/account/StaffAccountSecurity";

/** Admin view of an employee's email: verified or not, with "Send verification link". */
export function EmployeeEmailStatus({ employeeId, email, verified }) {
  return (
    <EmailVerificationRow email={email} verified={verified} onSend={() => sendEmployeeVerificationAction(employeeId)} />
  );
}
