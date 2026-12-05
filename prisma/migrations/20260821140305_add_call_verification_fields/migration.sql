-- CreateEnum
CREATE TYPE "VerificationCallType" AS ENUM ('VIDEO', 'AUDIO');

-- AlterTable
ALTER TABLE "Professional" ADD COLUMN     "addressVerifiedByCall" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "identityVerifiedByCall" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "verificationCallType" "VerificationCallType";
