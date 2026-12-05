// Shared between EmployeeRowActions (list page) and EmployeeStatusPanel (detail page)
// so the status-change options/copy stay in exactly one place.

// EmployeeStatus enum -> Title Case for display/StatusBadge
export const EMPLOYEE_STATUS_LABEL = {
  ACTIVE: "Active",
  ON_LEAVE: "On Leave",
  SUSPENDED: "Suspended",
  TERMINATED: "Terminated",
};

export const EMPLOYEE_STATUS_OPTIONS = [
  { code: "ACTIVE", label: "Activate" },
  { code: "ON_LEAVE", label: "Mark On Leave" },
  { code: "SUSPENDED", label: "Suspend" },
  { code: "TERMINATED", label: "Terminate" },
];

export const EMPLOYEE_STATUS_CONFIRM_COPY = {
  ACTIVE: {
    title: "Activate employee?",
    description: (name) => `${name} will be able to sign in again.`,
    variant: "default",
  },
  ON_LEAVE: {
    title: "Mark employee on leave?",
    description: (name) =>
      `${name} will be unable to sign in while on leave. Their role stays assigned — activate them again when they're back.`,
    variant: "destructive",
  },
  SUSPENDED: {
    title: "Suspend employee?",
    description: (name) =>
      `${name} will be unable to sign in until reactivated. Their role stays assigned.`,
    variant: "destructive",
  },
  TERMINATED: {
    title: "Terminate employee?",
    description: (name) =>
      `${name} will lose their role and be unable to sign in. Their employee record is kept for history — if they're re-hired later, you'll re-add the role rather than losing this record.`,
    variant: "destructive",
  },
};
