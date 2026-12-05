-- Marketplace search filters ACTIVE professionals by city/locality and by
-- profession; the existing unique indexes lead with professionalId, so they
-- can't serve those lookups.

-- CreateIndex
CREATE INDEX "ProfessionalServiceArea_cityId_localityId_idx" ON "ProfessionalServiceArea"("cityId", "localityId");

-- CreateIndex
CREATE INDEX "ProfessionalProfession_professionId_idx" ON "ProfessionalProfession"("professionId");
