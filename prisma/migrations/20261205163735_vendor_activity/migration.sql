-- CreateEnum
CREATE TYPE "VendorActivityAction" AS ENUM ('CREATED', 'UPDATED', 'APPROVED', 'REJECTED', 'VERIFIED', 'UNVERIFIED');

-- CreateTable
CREATE TABLE "VendorActivity" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT,
    "vendorName" TEXT NOT NULL,
    "actorId" TEXT,
    "actorName" TEXT NOT NULL,
    "action" "VendorActivityAction" NOT NULL,
    "summary" TEXT NOT NULL,
    "changes" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VendorActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VendorActivity_vendorId_createdAt_idx" ON "VendorActivity"("vendorId", "createdAt");

-- CreateIndex
CREATE INDEX "VendorActivity_createdAt_idx" ON "VendorActivity"("createdAt");

-- CreateIndex
CREATE INDEX "VendorActivity_actorId_createdAt_idx" ON "VendorActivity"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "VendorActivity" ADD CONSTRAINT "VendorActivity_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
