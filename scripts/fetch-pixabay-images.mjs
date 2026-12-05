// Downloads one Pixabay photo per category (and one for the home hero) into public/images,
// then writes src/data/public-images.json so the site knows which images exist.
//
//   PIXABAY_API_KEY=xxxx node scripts/fetch-pixabay-images.mjs
//   (or put PIXABAY_API_KEY in .env). Free key: https://pixabay.com/api/docs/
//
// Pixabay's licence allows self-hosting; hot-linking their CDN is not allowed, so we download.
// Re-run with --force to replace images already downloaded. Photos are saved with the Pixabay page URL
// in the manifest, so you can review each one.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const env = fs.existsSync(path.join(root, ".env"))
  ? Object.fromEntries(
      fs.readFileSync(path.join(root, ".env"), "utf8").split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => {
        const i = l.indexOf("=");
        return [l.slice(0, i), l.slice(i + 1).trim().replace(/^["']+|["']+$/g, "")];
      }),
    )
  : {};
const key = process.env.PIXABAY_API_KEY || env.PIXABAY_API_KEY;
if (!key) {
  console.error("Set PIXABAY_API_KEY (free: https://pixabay.com/api/docs/)");
  process.exit(1);
}
const force = process.argv.includes("--force");

const QUERIES = {
  hero: "indian wedding celebration",
  MARRIAGE_HALL: "indian wedding venue",
  TENT_HOUSE: "wedding tent shamiana",
  HALWAI: "indian sweets mithai",
  DJ_BAND_DHOL: "dhol drum music",
  LIGHT_DECORATION: "wedding lights decoration",
  WATER_SUPPLIER: "drinking water bottles",
  BALLOON_DECORATOR: "balloon decoration party",
  PHOOL_WALA: "marigold flower garland",
  GHODI_BAGGI: "wedding horse baraat",
  JAGRAN_PARTY: "stage microphone concert",
  PANDIT: "puja diya hindu ritual",
  BARTAN_RENT: "steel utensils kitchen",
  MEHNDI_ARTIST: "mehndi henna hands",
  MAKEUP_ARTIST: "bridal makeup",
  PHOTOGRAPHER: "photographer camera wedding",
  CARD_PRINTING: "wedding invitation card",
};

const manifestPath = path.join(root, "src/data/public-images.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : { hero: null, categories: {} };

async function fetchOne(name, query) {
  const dir = name === "hero" ? "public/images" : "public/images/categories";
  const file = name === "hero" ? "hero.jpg" : `${name.toLowerCase().replace(/_/g, "-")}.jpg`;
  const rel = `/${dir.replace("public/", "")}/${file}`;
  if (!force && fs.existsSync(path.join(root, dir, file))) return { rel, skipped: true };

  const orientation = name === "hero" ? "horizontal" : "all";
  const url = `https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(query)}&image_type=photo&orientation=${orientation}&safesearch=true&per_page=5&order=popular&min_width=${name === "hero" ? 1280 : 640}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${name}: API ${res.status} ${await res.text()}`);
  const hit = (await res.json()).hits?.[0];
  if (!hit) throw new Error(`${name}: no result for "${query}"`);
  const img = await fetch(name === "hero" ? hit.largeImageURL : hit.webformatURL);
  if (!img.ok) throw new Error(`${name}: download ${img.status}`);
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, file), Buffer.from(await img.arrayBuffer()));
  return { rel, source: hit.pageURL };
}

for (const [name, query] of Object.entries(QUERIES)) {
  try {
    const { rel, source, skipped } = await fetchOne(name, query);
    if (name === "hero") manifest.hero = rel;
    else manifest.categories[name] = rel;
    console.log(skipped ? "have" : "got ", name.padEnd(18), source ?? "");
  } catch (e) {
    console.warn("FAIL", e.message);
  }
  await new Promise((r) => setTimeout(r, 400));
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log("manifest written:", manifestPath);
