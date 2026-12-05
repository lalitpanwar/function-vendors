// Base accounts created by `npx prisma db seed`.
//
// Local development: the passwords below are used as they are.
// PRODUCTION (SEED_PRODUCTION=true): only the Super Admin is created, and its
// password MUST be given in SEED_ADMIN_PASSWORD, so no password from this
// public file ever protects a live account. See docs/architecture/07-staged-launch.md.

// Overridable so a production admin can use a real address: SEED_ADMIN_EMAIL
export const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@functionvendors.local";
export const DEMO_EXECUTIVE_EMAIL = "executive1@functionvendors.local";

export const usersData = [
  {
    name: "Super Admin",
    phone: "9999999999",
    email: ADMIN_EMAIL,
    emailVerifiedAt: new Date(),
    password: "Admin@123",
    passwordEnv: "SEED_ADMIN_PASSWORD",
    phoneVerified: true,
    isActive: true,
  },
  {
    // Demo account for local testing only; never created in production.
    name: "Executive",
    phone: "9000000001", // a made-up number: never put a real person's number in the repository
    email: DEMO_EXECUTIVE_EMAIL,
    emailVerifiedAt: new Date(),
    password: "emp@1234",
    passwordEnv: "SEED_EXECUTIVE_PASSWORD",
    demo: true,
    phoneVerified: true,
    isActive: true,
  },
];
