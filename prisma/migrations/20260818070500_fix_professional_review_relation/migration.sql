-- Add REJECTED as a distinct terminal status, separate from PENDING (not yet
-- reviewed) and SUSPENDED/BLOCKED (was active, then actioned against).
ALTER TYPE "ProfessionalStatus" ADD VALUE 'REJECTED' BEFORE 'SUSPENDED';

-- Rename to reflect that this field holds notes for both approval and
-- rejection, not only approval.
ALTER TABLE "Professional" RENAME COLUMN "approvalRemarks" TO "reviewRemarks";

-- reviewedBy must point at Employee, not User: every staff member who can
-- review a Professional (REVIEWER/ADMIN/SUPER_ADMIN) always has an Employee
-- record, matching assignedEmployee/createdByEmployee on this same model.
ALTER TABLE "Professional" DROP CONSTRAINT "Professional_reviewedByUserId_fkey";
ALTER TABLE "Professional" RENAME COLUMN "reviewedByUserId" TO "reviewedByEmployeeId";
ALTER INDEX "Professional_reviewedByUserId_idx" RENAME TO "Professional_reviewedByEmployeeId_idx";
ALTER TABLE "Professional" ADD CONSTRAINT "Professional_reviewedByEmployeeId_fkey" FOREIGN KEY ("reviewedByEmployeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;
