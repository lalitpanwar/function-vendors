-- "review" vocabulary on Professional collided with ProfessionalReview (the
-- customer star-rating model) — same reason REVIEWER role was renamed to
-- VERIFIER. Rename the matching fields to "verify" vocabulary for consistency.
ALTER TABLE "Professional" RENAME COLUMN "reviewRemarks" TO "verificationRemarks";
ALTER TABLE "Professional" RENAME COLUMN "reviewedAt" TO "verifiedAt";

ALTER TABLE "Professional" DROP CONSTRAINT "Professional_reviewedByEmployeeId_fkey";
ALTER TABLE "Professional" RENAME COLUMN "reviewedByEmployeeId" TO "verifiedByEmployeeId";
ALTER INDEX "Professional_reviewedByEmployeeId_idx" RENAME TO "Professional_verifiedByEmployeeId_idx";
ALTER TABLE "Professional" ADD CONSTRAINT "Professional_verifiedByEmployeeId_fkey" FOREIGN KEY ("verifiedByEmployeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
