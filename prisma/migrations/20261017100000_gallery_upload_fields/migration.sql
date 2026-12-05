-- Gallery uploads: keep the Cloudinary id (for delete) and image size.

-- AlterTable
ALTER TABLE "ProfessionalGallery" ADD COLUMN "publicId" TEXT,
ADD COLUMN "width" INTEGER,
ADD COLUMN "height" INTEGER;

-- DropIndex
DROP INDEX "ProfessionalGallery_professionalId_idx";

-- CreateIndex
CREATE INDEX "ProfessionalGallery_professionalId_isActive_sortOrder_idx" ON "ProfessionalGallery"("professionalId", "isActive", "sortOrder");
