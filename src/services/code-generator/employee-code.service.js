/**
 * ----------------------------------
 * File: employee-code.service.js
 *
 * Purpose: Generate Employee Code
 *
 * RESPONSIBILITIES:
 * - Find Last EMployee
 * - Generate New Employee Code.
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import findLastEmployeeCode from "@/repositories/employee/employee.repository";


export async function generateEmployeeCode(){

    const lastEmployee = await findLastEmployeeCode();
    if(!lastEmployee){
        return "EMP0001";
    }

    const lastNumber = Number(
        lastEmployee.employeeCode.replace("EMP", "")
    );

    const nextNumber = lastEmployee + 1;
const nextEmployeeCode = String(nextNumber).padStart(4, "0");
    return `EMP${nextEmployeeCode}`;
}