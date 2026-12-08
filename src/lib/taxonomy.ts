/**
 * Names and URL slugs for the Prisma enums. One place for everything a page or
 * form shows about a category, area or function. `satisfies Record<…>` makes
 * the build fail if an enum value is added without an entry here.
 *
 * Type-only imports: safe to use in Client Components.
 */
import type { Area, Category, FunctionType, PriceKind, VendorStatus } from "@prisma/client";

type Meta = { slug: string; label: string; hi: string };

export const CATEGORY_META = {
  MARRIAGE_HALL: { slug: "marriage-hall", label: "Wedding Venue", hi: "शादी की जगह" },
  TENT_HOUSE: { slug: "tent-house", label: "Tent House", hi: "टेंट हाउस" },
  HALWAI: { slug: "halwai", label: "Halwai / Catering", hi: "हलवाई" },
  DJ_BAND_DHOL: { slug: "dj-band-dhol", label: "DJ / Band / Dhol", hi: "डीजे, बैंड, ढोल" },
  LIGHT_DECORATION: { slug: "light-decoration", label: "Light & Decoration", hi: "लाइट और डेकोरेशन" },
  WATER_SUPPLIER: { slug: "water-supplier", label: "Water Supplier", hi: "पानी सप्लाई" },
  BALLOON_DECORATOR: { slug: "balloon-decorator", label: "Balloon Decorator", hi: "बैलून डेकोरेशन" },
  PHOOL_WALA: { slug: "phool-wala", label: "Phool Wala", hi: "फूल वाला" },
  GHODI_BAGGI: { slug: "ghodi-baggi", label: "Ghodi / Baggi", hi: "घोड़ी और बग्घी" },
  JAGRAN_PARTY: { slug: "jagran-party", label: "Jagran Party", hi: "जागरण पार्टी" },
  PANDIT: { slug: "pandit", label: "Pandit", hi: "पंडित" },
  BARTAN_RENT: { slug: "bartan-rent", label: "Bartan on Rent", hi: "बर्तन किराये पर" },
  MEHNDI_ARTIST: { slug: "mehndi-artist", label: "Mehndi Artist", hi: "मेहंदी आर्टिस्ट" },
  MAKEUP_ARTIST: { slug: "makeup-artist", label: "Makeup Artist", hi: "मेकअप आर्टिस्ट" },
  PHOTOGRAPHER: { slug: "photographer", label: "Photographer", hi: "फोटोग्राफर" },
  CARD_PRINTING: { slug: "card-printing", label: "Card Printing", hi: "कार्ड प्रिंटिंग" },
  OTHER: { slug: "other", label: "Other", hi: "अन्य" },
} satisfies Record<Category, Meta>;

/** The words people use for a wedding venue: shown under the category name, used in search and SEO. */
export const VENUE_WORDS = "मैरिज होम, बैंक्वेट हॉल, लॉन, फार्म हाउस";

export const AREA_META = {
  NANDGRAM: { slug: "nandgram", label: "Nandgram", hi: "नंदग्राम" },
  SIHANI: { slug: "sihani", label: "Sihani", hi: "सिहानी" },
  GHUKNA: { slug: "ghukna", label: "Ghukna", hi: "घूकना" },
  SEWA_NAGAR: { slug: "sewa-nagar", label: "Sewa Nagar", hi: "सेवा नगर" },
  PATEL_NAGAR: { slug: "patel-nagar", label: "Patel Nagar", hi: "पटेल नगर" },
  OTHER: { slug: "other", label: "Other", hi: "अन्य" },
} satisfies Record<Area, Meta>;

export const FUNCTION_META = {
  SHAADI: { slug: "shaadi", label: "Shaadi", hi: "शादी" },
  SAGAI: { slug: "sagai", label: "Sagai", hi: "सगाई" },
  MUNDAN: { slug: "mundan", label: "Mundan", hi: "मुंडन" },
  JAGRAN: { slug: "jagran", label: "Jagran", hi: "जागरण" },
  BHANDARA: { slug: "bhandara", label: "Bhandara", hi: "भंडारा" },
  TEHRVI: { slug: "tehrvi", label: "Tehrvi", hi: "तेरहवीं" },
  BIRTHDAY: { slug: "birthday", label: "Birthday", hi: "बर्थडे" },
  GRIHA_PRAVESH: { slug: "griha-pravesh", label: "Griha Pravesh", hi: "गृह प्रवेश" },
  RECEPTION: { slug: "reception", label: "Reception", hi: "रिसेप्शन" },
  RING_CEREMONY: { slug: "ring-ceremony", label: "Ring Ceremony", hi: "रिंग सेरेमनी" },
  HALDI_MEHNDI: { slug: "haldi-mehndi", label: "Haldi / Mehndi", hi: "हल्दी-मेहंदी" },
  SANGEET: { slug: "sangeet", label: "Ladies Sangeet", hi: "लेडीज़ संगीत" },
  ANNIVERSARY: { slug: "anniversary", label: "Anniversary", hi: "सालगिरह" },
  GOD_BHARAI: { slug: "god-bharai", label: "God Bharai", hi: "गोद भराई" },
  NAAMKARAN: { slug: "naamkaran", label: "Naamkaran", hi: "नामकरण" },
  FAMILY_PARTY: { slug: "family-party", label: "Family Party / Retirement", hi: "फैमिली पार्टी" },
} satisfies Record<FunctionType, Meta>;

export const PRICE_KIND_META = {
  SERVICE: { label: "Services", single: "Service", hi: "सेवाएँ", hint: "Work you do, e.g. pre-wedding shoot" },
  PRODUCT: { label: "Products", single: "Product", hi: "सामान", hint: "Things you sell or rent, e.g. camper, chair, jaimala" },
} satisfies Record<PriceKind, { label: string; single: string; hi: string; hint: string }>;

export const VENDOR_STATUS_META = {
  PENDING: { label: "Pending" },
  APPROVED: { label: "Approved" },
  REJECTED: { label: "Rejected" },
} satisfies Record<VendorStatus, { label: string }>;

function keysOf<T extends Record<string, unknown>>(meta: T) {
  return Object.keys(meta) as Extract<keyof T, string>[];
}

export const CATEGORIES = keysOf(CATEGORY_META);
export const AREAS = keysOf(AREA_META);
export const FUNCTIONS = keysOf(FUNCTION_META);
export const PRICE_KINDS = keysOf(PRICE_KIND_META);
export const VENDOR_STATUSES = keysOf(VENDOR_STATUS_META);

/** Price units offered in the vendor form (free text is also allowed). */
export const COMMON_UNITS = [
  "per function",
  "per din",
  "per plate",
  "per piece",
  "per kg",
  "per jodi",
  "per camper",
  "per tanker",
  "per ghanta",
  "per raat",
  "per hath",
  "per 100 log",
  "per kursi per din",
];
