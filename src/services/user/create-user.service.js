/**
 * ----------------------------------
 * File: create-user.service.js
 *
 * Purpose: create new user
 *
 * RESPONSIBILITIES:
 * - Phone Exists
 * - Email Exists
 * - HashPassword
 * - Create Unique User
 *
 * NOTE:
 * No Prisma queries here.
 * ----------------------------------
 */

import { errorResponse, successResponse } from "@/lib/apiResponse";
import { hashPassword } from "@/lib/bcrypt";
import { createUserRecord, findUserByEmail, findUserByPhone } from "@/repositories/user/user.repository";


export async function createUser(data){

    //Phone Exists
    const phoneExists = await findUserByPhone(data.phone);
    if(phoneExists){

        return errorResponse(
            "Phone number already exists.",
            {
                phone: ["Phone number already exists"],
            }
        );
    }

    //Email Exists
    const emailExists = await findUserByEmail(data.email);
    if(emailExists){
        return errorResponse(
            "Email Already Exists",
            {
                email: ["Email Already Exists."],
            }
        )
    }
    

    //Hash Password
    const hashedPassword = await hashPassword(data.password);

    //create User
    const newUser = await createUserRecord({
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        passwordHash: hashedPassword,
        isActive: true,
        registrationSource: "ADMIN",
    });

    return successResponse(
        "User created successfully.",
        newUser
    )
}