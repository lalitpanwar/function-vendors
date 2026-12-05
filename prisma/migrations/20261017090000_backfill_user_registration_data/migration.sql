-- Data-only migration: fill fields that existed but were never written.

-- registrationSource: staff accounts and staff-created professionals were
-- added by an admin; everyone else (OTP self-signup) signed up themselves.
UPDATE "User" u SET "registrationSource" = 'ADMIN'
WHERE u."registrationSource" IS NULL
  AND (
    EXISTS (SELECT 1 FROM "Employee" e WHERE e."userId" = u."id")
    OR EXISTS (SELECT 1 FROM "Professional" p WHERE p."userId" = u."id" AND p."createdByEmployeeId" IS NOT NULL)
  );

UPDATE "User" u SET "registrationSource" = 'SELF'
WHERE u."registrationSource" IS NULL
  AND u."passwordHash" IS NULL;

-- phoneVerified: anyone who has completed an OTP login owns the number.
UPDATE "User" u SET "phoneVerified" = true
WHERE u."phoneVerified" = false
  AND EXISTS (SELECT 1 FROM "Otp" o WHERE o."phone" = u."phone" AND o."verifiedAt" IS NOT NULL);
