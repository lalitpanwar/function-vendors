-- Aadhaar / ID document uploads are removed: storing copies of Aadhaar is not
-- allowed. Identity is verified only on the audio/video verification call
-- (Professional.verificationCallType / verificationDocumentType record what
-- was seen — never the number or an image). The table held no rows when this
-- migration was written.

-- DropForeignKey
ALTER TABLE "ProfessionalDocument" DROP CONSTRAINT "ProfessionalDocument_professionalId_fkey";

-- DropTable
DROP TABLE "ProfessionalDocument";

-- DropEnum
DROP TYPE "DocumentStatus";

-- DropEnum
DROP TYPE "DocumentType";
