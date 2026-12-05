import { z } from "zod";

// One password rule for every staff password (reset, change, new employee).
// bcrypt only reads the first 72 bytes, hence the max.
export const passwordSchema = z
  .string()
  .min(8, { message: "Use at least 8 characters." })
  .max(72, { message: "Password is too long." })
  .regex(/[A-Za-z]/, { message: "Include at least one letter." })
  .regex(/\d/, { message: "Include at least one number." });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email({ message: "Enter a valid email address." }),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(20, { message: "This link is invalid." }).max(200),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: "Enter your current password." }),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from the current one.",
    path: ["newPassword"],
  });
