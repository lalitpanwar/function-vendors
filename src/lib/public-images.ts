import type { Category } from "@prisma/client";

import manifest from "@/data/public-images.json";

type Manifest = { hero: string | null; categories: Partial<Record<Category, string>> };
const images = manifest as Manifest;

/** Home hero photo: public/images/hero-bg.jpg (a Pixabay download via the script replaces it in the manifest). */
export const heroImage: string = images.hero ?? "/images/hero-bg.jpg";

/** Photo for a category card, or null (the card then shows its icon). */
export function categoryImage(category: Category): string | null {
  return images.categories[category] ?? null;
}
