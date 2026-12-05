import { employees } from "./data/employees.data.js";
export default async function seedEmployees(prisma){
    console.log("🌱 Seeding Employees...");

    for(const employee of employees){
        //Find user in user table
        const user = await prisma.user.findUnique({
           where: {
            email: employee.userEmail,
           }
        })

            if(!user){
        console.warn(`User not Found: ${employee.userEmail}`);
        continue;
    }
    //check Employee Already Exists
    const employeeExist = await prisma.employee.findUnique({
        where: {
            userId: user.id,
        }
    });

    if(employeeExist){
        console.warn(`Employee already exists: ${employee.userEmail}`);
        continue;
    }

    //Create Employee
    const createEmployee = await prisma.employee.create({
        data: {
            userId: user.id,
            employeeCode: employee.employeeCode,
           joiningDate: employee.joiningDate,
        }
    });
    console.log(`Employee Created: ${createEmployee.employeeCode} `);
    } //for loop


}