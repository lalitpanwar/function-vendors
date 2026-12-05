import { ADMIN_EMAIL, DEMO_EMPLOYEE_EMAIL } from "./users.data.js";

export const employees = [
    {
        userEmail: ADMIN_EMAIL,
        employeeCode: "EMP0001",
        joiningDate: new Date("2026-01-01"),

    },
    {
        userEmail: DEMO_EMPLOYEE_EMAIL,
        employeeCode: "EMP0007",
        joiningDate: new Date("2026-01-01"),
    },
]