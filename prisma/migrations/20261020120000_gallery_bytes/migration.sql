-- Size of each gallery photo, so a professional's total can be capped (5MB).
-- Existing rows stay NULL and are counted at the per-photo maximum (300KB).

-- AlterTable
ALTER TABLE "ProfessionalGallery" ADD COLUMN "bytes" INTEGER;
