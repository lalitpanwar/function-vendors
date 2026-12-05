/*
  Warnings:

  - You are about to drop the column `profileImageKey` on the `Employee` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "RegistrationSource" AS ENUM ('ADMIN', 'SELF', 'IMPORT', 'API');

-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "profileImageKey";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarPublicId" TEXT,
ADD COLUMN     "avatarUrl" TEXT,
ADD COLUMN     "registrationSource" "RegistrationSource";

-- CreateIndex
CREATE INDEX "UserRole_userId_idx" ON "UserRole"("userId");

-- CreateIndex
CREATE INDEX "UserRole_roleId_idx" ON "UserRole"("roleId");
