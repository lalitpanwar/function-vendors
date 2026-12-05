-- Audit trail of changes to a professional's profile (staff + self-service).

-- CreateTable
CREATE TABLE "ProfessionalActivity" (
    "id" TEXT NOT NULL,
    "professionalId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "actorName" TEXT,
    "actorType" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProfessionalActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProfessionalActivity_professionalId_createdAt_idx" ON "ProfessionalActivity"("professionalId", "createdAt");

-- CreateIndex
CREATE INDEX "ProfessionalActivity_actorUserId_idx" ON "ProfessionalActivity"("actorUserId");

-- CreateIndex
CREATE INDEX "ProfessionalActivity_createdAt_idx" ON "ProfessionalActivity"("createdAt");

-- AddForeignKey
ALTER TABLE "ProfessionalActivity" ADD CONSTRAINT "ProfessionalActivity_professionalId_fkey" FOREIGN KEY ("professionalId") REFERENCES "Professional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfessionalActivity" ADD CONSTRAINT "ProfessionalActivity_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
