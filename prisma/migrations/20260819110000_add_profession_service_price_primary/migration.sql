ALTER TABLE "ProfessionService" ADD COLUMN "price" DECIMAL(10,2);
ALTER TABLE "ProfessionService" ADD COLUMN "isPrimary" BOOLEAN NOT NULL DEFAULT false;
