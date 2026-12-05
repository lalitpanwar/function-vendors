-- CreateEnum
CREATE TYPE "VerificationDocumentType" AS ENUM ('AADHAAR', 'VOTER_ID', 'DRIVING_LICENSE');

-- AlterTable
ALTER TABLE "Professional" DROP COLUMN "addressVerifiedByCall",
DROP COLUMN "identityVerifiedByCall",
ADD COLUMN     "nameAddressConfirmed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "verificationDocumentType" "VerificationDocumentType";

