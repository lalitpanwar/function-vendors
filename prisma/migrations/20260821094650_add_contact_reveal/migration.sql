-- CreateTable
CREATE TABLE "ContactReveal" (
    "id" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "professionalId" TEXT NOT NULL,
    "revealDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactReveal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContactReveal_customerPhone_revealDate_idx" ON "ContactReveal"("customerPhone", "revealDate");

-- CreateIndex
CREATE UNIQUE INDEX "ContactReveal_customerPhone_professionalId_revealDate_key" ON "ContactReveal"("customerPhone", "professionalId", "revealDate");

-- AddForeignKey
ALTER TABLE "ContactReveal" ADD CONSTRAINT "ContactReveal_professionalId_fkey" FOREIGN KEY ("professionalId") REFERENCES "Professional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
