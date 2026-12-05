import { ADMIN_EMAIL, DEMO_EMPLOYEE_EMAIL } from "./users.data.js";

export const userRoles = [
  {
    userEmail: ADMIN_EMAIL,
    roleCode: "SUPER_ADMIN",
  },
  {
    userEmail: DEMO_EMPLOYEE_EMAIL,
    roleCode: "EXECUTIVE",
  },
];