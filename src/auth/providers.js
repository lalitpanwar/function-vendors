/**
 * -------------------------------------
 * File: providers.js
 * Purpose: Register all authentication providers (like custom, google, git etc)
 * 
 * RESPONSIBILITIES:
 * - Office Staff Login Provider
 * - Professional Login Provider
 * - Customer Login Provider
 *
 * NOTE:
 * No Business Logic should be written here.
 * -------------------------------------
 */
import Credentials from "next-auth/providers/credentials";
import { authorizeProfessionalLogin } from "./authorize/professional.authorize";
import { authorizeOfficeLogin } from "./authorize/office.authorize";
import { authorizeCustomerLogin } from "./authorize/customer.authorize";

//Office Staff Provider
export const officeProvider = Credentials({
    id: "office-login",
    name: "Office Login",

    credentials: {
        email: {
            label: "Email",
            type: "email",
        },
        password: {
            label: "Password",
            type: "password",
        },
    }, //credentials

    authorize: authorizeOfficeLogin
})

export const professionalProvider = Credentials({
    id: "professional-login",
    name: "Professional Login",

    credentials: {
      phone: {
        label: "Phone",
        type: "text",
      },
      otp: {
        label: "OTP",
        type: "text",
      },
    }, //credentails
    authorize:authorizeProfessionalLogin
})

//Customer Provider
export const customerProvider = Credentials({
    id: "customer-login",
    name: "Customer Login",

    credentials: {
      phone: {
        label: "Phone",
        type: "text",
      },
      otp: {
        label: "OTP",
        type: "text",
      },
    }, //credentails
    authorize:authorizeCustomerLogin
})

//Export All Providers
export const providers = [
    officeProvider,
    professionalProvider,
    customerProvider,
];