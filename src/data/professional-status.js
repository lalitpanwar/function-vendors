// Shared between ProfessionalRowActions (list page), the status service and
// any future detail-page status control, so the status-change rules/copy
// stay in exactly one place.
//
// Rules:
// - BLOCK works from ANY status — a spam/fake signup is usually still
//   PENDING (often incomplete), and must be stoppable before verification.
// - SUSPEND only applies to a live (ACTIVE) profile.
// - REACTIVATE brings a SUSPENDED profile back live.
// - UNBLOCK returns a blocked profile to where it belongs: live again if it
//   had been approved before (publishedAt), otherwise back to PENDING so it
//   goes through verification like everyone else.
// Approve/Reject of a PENDING profile stays in the Verification wizard.

export const PROFESSIONAL_STATUS_ACTIONS = {
  REACTIVATE: { label: "Reactivate", variant: "default" },
  SUSPEND: { label: "Suspend", variant: "destructive" },
  BLOCK: { label: "Block", variant: "destructive" },
  UNBLOCK: { label: "Unblock", variant: "default" },
};

export const PROFESSIONAL_STATUS_ACTION_CODES = Object.keys(PROFESSIONAL_STATUS_ACTIONS);

/** Which status actions are available for a profile in `status`. */
export function getProfessionalStatusActions(status) {
  switch (status) {
    case "ACTIVE":
      return ["SUSPEND", "BLOCK"];
    case "SUSPENDED":
      return ["REACTIVATE", "BLOCK"];
    case "BLOCKED":
      return ["UNBLOCK"];
    case "PENDING":
    case "REJECTED":
      return ["BLOCK"];
    default:
      return [];
  }
}

/** The status an action leads to. `wasPublished` = approved at some point. */
export function resolveProfessionalStatusAction(action, wasPublished) {
  if (action === "REACTIVATE") return "ACTIVE";
  if (action === "SUSPEND") return "SUSPENDED";
  if (action === "BLOCK") return "BLOCKED";
  if (action === "UNBLOCK") return wasPublished ? "ACTIVE" : "PENDING";
  return null;
}

export const PROFESSIONAL_STATUS_CONFIRM_COPY = {
  REACTIVATE: {
    title: "Reactivate professional?",
    description: (name) => `${name}'s profile will be visible to customers again.`,
  },
  SUSPEND: {
    title: "Suspend professional?",
    description: (name) => `${name}'s profile will be hidden from customers until reactivated.`,
  },
  BLOCK: {
    title: "Block professional?",
    description: (name) =>
      `${name} will be hidden from customers and won't be able to log in. Use this for spam or fake accounts.`,
  },
  UNBLOCK: {
    title: "Unblock professional?",
    description: (name) =>
      `${name} will be able to log in again. If they were approved before, their profile goes live again; otherwise it goes back to verification.`,
  },
};
