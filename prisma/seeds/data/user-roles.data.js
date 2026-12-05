import { ADMIN_EMAIL, DEMO_EXECUTIVE_EMAIL } from "./users.data.js";

export const userRoles = [
  {
    userEmail: ADMIN_EMAIL,
    roleCode: "SUPER_ADMIN",
  },
  {
    userEmail: DEMO_EXECUTIVE_EMAIL,
    roleCode: "EXECUTIVE",
  },
];