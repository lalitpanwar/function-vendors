// Master permission list. Codes are checked by the admin pages and Server
// Actions via src/lib/rbac.js. Add new vendor-side permissions here.
export const permissions = [
  {
    code: "MANAGE_USERS",
    displayName: "Manage Users",
    description: "View and edit user accounts.",
    sortOrder: 1,
  },
  {
    code: "MANAGE_ROLES",
    displayName: "Manage Roles",
    description: "Add/edit roles and activate or deactivate them.",
    sortOrder: 2,
  },
  {
    code: "MANAGE_VENDORS",
    displayName: "Manage Vendors",
    description: "Create, edit and delete vendors, prices and photos.",
    sortOrder: 3,
  },
  {
    code: "APPROVE_VENDORS",
    displayName: "Approve Vendors",
    description: "Approve or reject vendors added by other staff. Only approved vendors go live on the public site.",
    sortOrder: 4,
  },
  {
    code: "VERIFY_VENDORS",
    displayName: "Verify Vendors",
    description: "Toggle the verified flag and the featured plan on a vendor.",
    sortOrder: 5,
  },
  {
    code: "IMPORT_VENDORS",
    displayName: "Import Vendors",
    description: "Upload the data-collection CSV and insert the rows.",
    sortOrder: 6,
  },
];
