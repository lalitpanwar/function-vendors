// Master permission list, grounded in the real actions that exist in the
// manage panel today (see src/data/navigation/manage.navigation.js for the
// matching areas). Not yet checked anywhere in code — see role-permission
// docs for why.
export const permissions = [
  {
    code: "MANAGE_USERS",
    displayName: "Manage Users",
    description: "View and edit user accounts (Identity > Users).",
    sortOrder: 1,
  },
  {
    code: "MANAGE_ROLES",
    displayName: "Manage Roles",
    description: "Add/edit roles and activate or deactivate them.",
    sortOrder: 2,
  },
  {
    code: "MANAGE_EMPLOYEES",
    displayName: "Manage Employees",
    description: "Add/edit staff profiles and change their employment status.",
    sortOrder: 3,
  },
  {
    code: "ASSIGN_MANAGER",
    displayName: "Assign Manager",
    description: "Set which employee manages which, and build teams.",
    sortOrder: 4,
  },
  {
    code: "MANAGE_PROFESSIONALS",
    displayName: "Manage Professionals",
    description: "Add/edit professional (karigar) profiles, address, professions/services, service areas.",
    sortOrder: 5,
  },
  {
    code: "VERIFY_PROFESSIONALS",
    displayName: "Verify Professionals",
    description: "Approve or reject a pending professional profile.",
    sortOrder: 6,
  },
  {
    code: "MANAGE_PROFESSIONAL_STATUS",
    displayName: "Manage Professional Status",
    description: "Suspend, block, or reactivate an already-verified professional.",
    sortOrder: 7,
  },
  {
    code: "MANAGE_LOCATIONS",
    displayName: "Manage Locations",
    description: "Browse states/cities and add localities.",
    sortOrder: 8,
  },
  {
    code: "MANAGE_CATALOG",
    displayName: "Manage Professions & Services",
    description: "Add/edit the profession + service catalog professionals pick from.",
    sortOrder: 9,
  },
  {
    code: "VIEW_ACTIVITY_LOG",
    displayName: "View Activity Log",
    description: "See who changed what on professional profiles (staff and self-service).",
    sortOrder: 10,
  },
  {
    code: "APPROVE_REVIEWS",
    displayName: "Approve Reviews",
    description: "Approve or hide customer reviews before they show on a professional's profile.",
    sortOrder: 11,
  },
];
