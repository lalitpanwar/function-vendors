-- Table is empty (Professional feature not built yet), safe to add as NOT NULL directly.
ALTER TABLE "Professional" ADD COLUMN "professionalCode" TEXT NOT NULL;
CREATE UNIQUE INDEX "Professional_professionalCode_key" ON "Professional"("professionalCode");
