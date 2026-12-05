-- Pairs with the existing "image" URL column, matching the User.avatarUrl/
-- avatarPublicId pattern, so a replaced/deleted service image can be cleaned
-- up from Cloudinary later.
ALTER TABLE "ProfessionService" ADD COLUMN "imagePublicId" TEXT;
