export const roles = [
  {
    code: "SUPER_ADMIN",
    displayName: "Super Admin",
    description: "Full access to the system.",
    sortOrder: 1,
  },
  {
    code: "ADMIN",
    displayName: "Admin",
    description: "Manage day-to-day operations.",
    sortOrder: 2,
  },
  {
    code: "EXECUTIVE",
    displayName: "Executive",
    description: "Add and edit vendors, import the data-collection sheet.",
    sortOrder: 3,
  },
  {
    code: "VERIFIER",
    displayName: "Verifier",
    description: "Mark vendors as verified after checking them.",
    sortOrder: 4,
  },
  {
    code: "CUSTOMER",
    displayName: "Customer",
    description: "Customer account (phone + OTP login).",
    sortOrder: 5,
  },
];
