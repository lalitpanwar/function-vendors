/**
 * Category-specific fields stored in Vendor.details (JSON).
 *
 * The admin form, the Zod validation and the public vendor page all read this
 * one config. Adding fields to a category, or a whole category, only needs an
 * entry here (a new category also needs the enum value + taxonomy entry).
 *
 * Booleans are optional on purpose: "not asked" is different from "no".
 */
import { z } from "zod";
import type { Category } from "@prisma/client";

type Option = { value: string; label: string; hi?: string };

/**
 * hi:   Hindi label for the public page (the dashboard keeps the English label).
 * tile: priority for the highlight tiles at the top of the public vendor page (1 = shown first).
 *       Only fields with a value (and booleans that are "yes") are shown there.
 */
type Base = { key: string; label: string; hi?: string; tile?: number; required?: boolean; hint?: string;
  /** Dashboard form: heading this field sits under, and the question to ask the vendor. */
  group?: string;
  ask?: string;
};

export type FieldDef =
  | (Base & { type: "text" })
  | (Base & { type: "number"; min?: number; max?: number; unit?: string; year?: boolean })
  | (Base & { type: "boolean" })
  | (Base & { type: "select" | "multi"; options: Option[] });

/** opts("Hall|हॉल", "Lawn|लॉन"): English label (dashboard) | Hindi label (public page). */
const opts = (...labels: string[]): Option[] =>
  labels.map((entry) => {
    const [label, hi] = entry.split("|");
    return { value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), label, ...(hi ? { hi } : {}) };
  });

export const categoryFields: Partial<Record<Category, FieldDef[]>> = {
  MARRIAGE_HALL: [
    { key: "capacity", group: "Type and capacity", ask: "हॉल के अंदर कितने लोग आ सकते हैं?", label: "Guests in the hall", hi: "हॉल में कितने लोग", tile: 1, type: "number", min: 1, max: 20000, unit: "people" },
    { key: "lawnCapacity", group: "Type and capacity", ask: "खुली जगह में कितने लोग? खुली जगह न हो तो खाली छोड़ें।", label: "Guests on open lawn", hi: "खुले में कितने लोग", tile: 2, type: "number", min: 1, max: 20000, unit: "people" },
    { key: "venueType", group: "Type and capacity", ask: "आप अपनी जगह को क्या कहते हैं? एक से ज़्यादा चुन सकते हैं।", label: "Venue", hi: "जगह का प्रकार", tile: 5, type: "multi", options: [
      ...opts("Marriage home|मैरिज होम"),
      // The stored value stays "hall" for vendors saved before the rename.
      { value: "hall", label: "Banquet hall", hi: "बैंक्वेट हॉल" },
      ...opts("Lawn|लॉन", "Farm house|फार्म हाउस", "Dharamshala|धर्मशाला"),
    ] },
    { key: "hasAC", group: "AC and rooms", ask: "क्या पूरा हॉल AC है?", label: "Fully air-conditioned hall", hi: "पूरा AC हॉल", tile: 3, type: "boolean" },
    { key: "acStage", group: "AC and rooms", ask: "क्या वरमाला वाला हॉल AC है?", label: "AC varmala hall", hi: "वरमाला के लिए AC हॉल", type: "boolean" },
    { key: "rooms", group: "AC and rooms", ask: "मेहमानों के कितने कमरे हैं? न हों तो 0 लिखें।", label: "Guest rooms", hi: "गेस्ट रूम", tile: 4, type: "number", min: 0, max: 500 },
    { key: "coupleRoom", group: "AC and rooms", ask: "दूल्हा-दुल्हन के लिए अलग कमरा है?", label: "Bride and groom room", hi: "दूल्हा-दुल्हन का कमरा", type: "boolean" },
    { key: "parking", group: "Parking and DJ", ask: "पार्किंग है?", label: "Parking", hi: "पार्किंग की सुविधा", tile: 6, type: "boolean" },
    { key: "carParking", group: "Parking and DJ", ask: "करीब कितनी कारें खड़ी हो सकती हैं?", label: "Car parking (number of cars)", hi: "कितनी कारों की पार्किंग", type: "number", min: 0, max: 5000 },
    { key: "djTime", group: "Parking and DJ", ask: "DJ कब तक बज सकता है?", label: "DJ allowed", hi: "DJ", type: "select", options: opts("Till 10 pm|रात 10 बजे तक", "Indoor after 10 pm|10 बजे के बाद सिर्फ़ बंद हॉल में", "No DJ|मना है") },
    { key: "inhouseCatering", group: "Food and rules", ask: "क्या हॉल खुद खाना बनवाता है?", label: "In-house catering", hi: "हॉल की अपनी कैटरिंग", type: "boolean" },
    { key: "outsideCatering", group: "Food and rules", ask: "क्या ग्राहक अपना हलवाई ला सकता है?", label: "Outside caterer allowed", hi: "बाहर का हलवाई बुला सकते हैं", type: "boolean" },
    { key: "nonVegAllowed", group: "Food and rules", ask: "क्या नॉन-वेज बन सकता है?", label: "Non-veg allowed", hi: "नॉन-वेज की इजाज़त", type: "boolean" },
    { key: "alcohol", group: "Food and rules", ask: "शराब मना है, या सरकारी लाइसेंस के साथ?", label: "Alcohol", hi: "शराब", type: "select", options: opts("Not allowed|मना है", "Only with licence|सिर्फ़ लाइसेंस के साथ") },
    { key: "outsideDecor", group: "Other", ask: "क्या ग्राहक अपना डेकोरेटर ला सकता है?", label: "Outside decorator allowed", hi: "बाहर का डेकोरेटर बुला सकते हैं", type: "boolean" },
    { key: "powerBackup", group: "Other", ask: "बिजली जाने पर जनरेटर है?", label: "Generator / power backup", hi: "जनरेटर / पावर बैकअप", type: "boolean" },
  ],
  TENT_HOUSE: [
    { key: "maxGuests", label: "Largest tent (guests)", hi: "कितने लोगों तक का टेंट", tile: 1, type: "number", min: 1, max: 20000, unit: "people" },
    { key: "items", label: "Items", hi: "सामान", tile: 2, type: "multi", options: opts("Chairs|कुर्सी", "Shamiyana|शामियाना", "Cooler|कूलर", "Gadde|गद्दे", "Stage|स्टेज", "Bartan|बर्तन") },
    { key: "setupIncluded", label: "Setup and pick-up included", hi: "लगाना-उठाना रेट में शामिल", tile: 3, type: "boolean" },
  ],
  HALWAI: [
    { key: "foodType", label: "Food type", hi: "खाना", tile: 1, type: "multi", options: opts("Veg|शाकाहारी", "Non-veg|नॉन-वेज") },
    { key: "minPlates", label: "Minimum plates", hi: "कम से कम प्लेट", tile: 2, type: "number", min: 1, max: 100000, unit: "plate" },
    { key: "maxPlates", label: "Maximum plates", hi: "ज़्यादा से ज़्यादा प्लेट", tile: 3, type: "number", min: 1, max: 100000, unit: "plate" },
    { key: "cuisine", label: "Cuisine", hi: "क्या बनाते हैं", type: "multi", options: opts("North Indian|उत्तर भारतीय", "Sweets|मिठाई", "South Indian|साउथ इंडियन", "Chaat|चाट", "Chinese|चाइनीज़") },
    { key: "liveCounters", label: "Live counters", hi: "लाइव काउंटर", type: "boolean" },
    { key: "staffIncluded", label: "Waiters and crockery included", hi: "वेटर और बर्तन रेट में शामिल", tile: 4, type: "boolean" },
  ],
  WATER_SUPPLIER: [
    { key: "types", label: "Supplies", hi: "क्या देते हैं", tile: 1, type: "multi", options: opts("Camper 20L|कैम्पर 20L", "Tanker|टैंकर", "Bottle|बोतल") },
    { key: "minOrder", label: "Minimum order", hi: "कम से कम ऑर्डर", tile: 2, type: "number", min: 1, max: 100000 },
    { key: "homeDelivery", label: "Delivers to the venue", hi: "वेन्यू तक पहुँचाते हैं", tile: 3, type: "boolean" },
    { key: "sameDay", label: "Same-day delivery", hi: "उसी दिन डिलीवरी", tile: 4, type: "boolean" },
  ],
  BALLOON_DECORATOR: [
    { key: "themes", label: "Theme", hi: "थीम", tile: 1, type: "multi", options: opts("Birthday|बर्थडे", "Baby shower|बेबी शावर", "Anniversary|एनिवर्सरी", "Welcome baby|वेलकम बेबी", "Stage|स्टेज", "Entry gate|एंट्री गेट", "Car decoration|गाड़ी सजावट") },
    { key: "setupAtVenue", label: "Sets up at your venue", hi: "आपके वेन्यू पर आकर लगाते हैं", tile: 2, type: "boolean" },
  ],
  PHOOL_WALA: [
    { key: "work", label: "Work", hi: "काम", tile: 1, type: "multi", options: opts("Mandap|मंडप", "Jaimala|जयमाला", "Gaadi sajana|गाड़ी सजावट", "Stage|स्टेज", "Puja|पूजा") },
    { key: "flowerType", label: "Flowers", hi: "फूल", tile: 2, type: "multi", options: opts("Fresh|ताज़े", "Artificial|आर्टिफिशियल") },
    { key: "homeDelivery", label: "Delivers to the venue", hi: "वेन्यू तक पहुँचाते हैं", tile: 3, type: "boolean" },
  ],
  DJ_BAND_DHOL: [
    { key: "services", label: "What they play", hi: "क्या बजाते हैं", tile: 1, type: "multi", options: opts("DJ|डीजे", "Band baja|बैंड बाजा", "Dhol|ढोल", "Nagada|नगाड़ा", "Sound system|साउंड सिस्टम", "Stage lights|स्टेज लाइट") },
    { key: "crew", label: "Team members", hi: "टीम में लोग", tile: 2, type: "number", min: 1, max: 200, unit: "members" },
    { key: "hoursIncluded", label: "Hours included in the rate", hi: "रेट में कितने घंटे", tile: 3, type: "number", min: 1, max: 24, unit: "hours" },
    { key: "soundIncluded", label: "Sound system included", hi: "साउंड सिस्टम रेट में शामिल", tile: 4, type: "boolean" },
  ],
  LIGHT_DECORATION: [
    { key: "work", label: "Work", hi: "काम", tile: 1, type: "multi", options: opts("Stage|स्टेज", "Entry gate|एंट्री गेट", "Pandal lighting|पंडाल लाइटिंग", "Fairy lights|फेयरी लाइट", "Flower decoration|फूल सजावट", "Theme decor|थीम डेकोर") },
    { key: "generator", label: "Generator available", hi: "जनरेटर साथ लाते हैं", tile: 2, type: "boolean" },
  ],
  GHODI_BAGGI: [
    { key: "items", label: "What they provide", hi: "क्या देते हैं", tile: 1, type: "multi", options: opts("Ghodi|घोड़ी", "Baggi|बग्घी", "Band set|बैंड सेट", "Doli|डोली", "Vintage car|विंटेज कार") },
    { key: "count", label: "Number of ghodi / baggi", hi: "कितनी घोड़ी / बग्घी", tile: 2, type: "number", min: 1, max: 100 },
  ],
  JAGRAN_PARTY: [
    { key: "kinds", label: "Programmes", hi: "कार्यक्रम", tile: 1, type: "multi", options: opts("Jagran|जागरण", "Kirtan|कीर्तन", "Bhajan sandhya|भजन संध्या", "Sai sandhya|साईं संध्या", "Chowki|चौकी") },
    { key: "members", label: "Team members", hi: "टीम में लोग", tile: 2, type: "number", min: 1, max: 100, unit: "members" },
    { key: "soundIncluded", label: "Sound system included", hi: "साउंड सिस्टम रेट में शामिल", tile: 3, type: "boolean" },
  ],
  PANDIT: [
    { key: "pujas", label: "Pujas done", hi: "कौन-कौन सी पूजा", tile: 1, type: "multi", options: opts("Vivah|विवाह", "Griha pravesh|गृह प्रवेश", "Satyanarayan katha|सत्यनारायण कथा", "Mundan|मुंडन", "Havan|हवन", "Naamkaran|नामकरण", "Tehrvi|तेहरवीं") },
    { key: "muhurat", label: "Gives muhurat", hi: "मुहूर्त निकालते हैं", tile: 2, type: "boolean" },
    { key: "samagri", label: "Puja samagri included", hi: "पूजा सामग्री रेट में शामिल", tile: 3, type: "boolean" },
    { key: "travel", label: "Comes to your venue", hi: "आपके यहाँ आते हैं", tile: 4, type: "boolean" },
  ],
  BARTAN_RENT: [
    { key: "items", label: "Items on rent", hi: "किराये पर क्या", tile: 1, type: "multi", options: opts("Steel plates|स्टील थाली", "Glasses|गिलास", "Degchi|देगची", "Cooking utensils|खाना बनाने के बर्तन", "Crockery|क्रॉकरी", "Serving items|परोसने का सामान") },
    { key: "homeDelivery", label: "Delivers and picks up", hi: "वेन्यू तक पहुँचाते हैं", tile: 2, type: "boolean" },
  ],
  MEHNDI_ARTIST: [
    { key: "kinds", label: "Mehndi styles", hi: "मेहंदी के प्रकार", tile: 1, type: "multi", options: opts("Bridal|दुल्हन", "Arabic|अरेबिक", "Rajasthani|राजस्थानी", "Guests|मेहमान", "Karwa Chauth|करवा चौथ") },
    { key: "homeVisit", label: "Visits your home", hi: "घर आकर लगाते हैं", tile: 2, type: "boolean" },
    { key: "teamSize", label: "Team size", hi: "टीम में कितने लोग", tile: 3, type: "number", min: 1, max: 100, unit: "members" },
  ],
  MAKEUP_ARTIST: [
    { key: "services", label: "Services", hi: "सर्विस", tile: 1, type: "multi", options: opts("Bridal|दुल्हन", "Party|पार्टी", "HD|HD", "Airbrush|एयरब्रश", "Hairstyle|हेयरस्टाइल", "Saree draping|साड़ी ड्रेपिंग") },
    { key: "homeVisit", label: "Visits your home", hi: "घर आकर करते हैं", tile: 2, type: "boolean" },
    { key: "brands", label: "Products / brands used", hi: "कौन से प्रोडक्ट", tile: 3, type: "text" },
  ],
  PHOTOGRAPHER: [
    { key: "services", label: "Services", hi: "सर्विस", tile: 1, type: "multi", options: opts("Photo|फोटो", "Video|वीडियो", "Candid|कैंडिड", "Pre-wedding|प्री-वेडिंग", "Drone|ड्रोन", "Album|एल्बम", "Live streaming|लाइव स्ट्रीमिंग", "Reels|रील्स") },
    { key: "teamSize", label: "Team size", hi: "टीम में कितने लोग", tile: 2, type: "number", min: 1, max: 50, unit: "members" },
    { key: "deliveryDays", label: "Delivery time", hi: "फोटो कितने दिन में", tile: 3, type: "number", min: 1, max: 180, unit: "days" },
  ],
  CARD_PRINTING: [
    { key: "types", label: "What they print", hi: "क्या छापते हैं", tile: 1, type: "multi", options: opts("Wedding card|शादी का कार्ड", "Digital invite|डिजिटल इनवाइट", "Sagai card|सगाई कार्ड", "Birthday card|बर्थडे कार्ड", "Visiting card|विज़िटिंग कार्ड", "Banner / flex|बैनर / फ्लेक्स") },
    { key: "minQty", label: "Minimum quantity", hi: "कम से कम कितने कार्ड", tile: 2, type: "number", min: 1, max: 100000 },
    { key: "deliveryDays", label: "Delivery time", hi: "कितने दिन में", tile: 3, type: "number", min: 1, max: 90, unit: "days" },
    { key: "designIncluded", label: "Design included", hi: "डिज़ाइन रेट में शामिल", tile: 4, type: "boolean" },
  ],
};

/**
 * Asked for every category: customers trust a vendor who has been around. Shown as "10 साल (2016 से)".
 * A marriage hall is a place, so there it asks how old the hall is. tile 0: first after the rate.
 */
const since = { key: "since", tile: 0, type: "number", min: 1950, max: 2100, year: true } as const;
const experienceField: FieldDef = { ...since, label: "Working since (year)", hi: "काम का अनुभव", hint: "The year the business started, e.g. 2015" };
const hallAgeField: FieldDef = { group: "Other", ask: "यह जगह किस साल से चल रही है?", ...since, label: "Hall running since (year)", hi: "हॉल कब से है", hint: "The year the hall opened, e.g. 2015" };

export function getCategoryFields(category: Category | "" | undefined): FieldDef[] {
  if (!category) return [];
  return [...(categoryFields[category] ?? []), category === "MARRIAGE_HALL" ? hallAgeField : experienceField];
}

const emptyToUndefined = (value: unknown) =>
  value === "" || value === null || (Array.isArray(value) && value.length === 0) ? undefined : value;

function fieldSchema(field: FieldDef): z.ZodType {
  switch (field.type) {
    case "text":
      return z.string().trim().max(200);
    case "number":
      return z
        .number()
        .int()
        .min(field.min ?? 0)
        .max(field.max ?? 1_000_000);
    case "boolean":
      return z.boolean();
    case "select": {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      return z.enum(values);
    }
    case "multi": {
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      return z.array(z.enum(values));
    }
  }
}

/**
 * Zod schema for Vendor.details of one category. Unknown keys are stripped,
 * empty values ("" / []) become undefined, and required fields must be filled.
 * A category without a config gets a schema that strips everything.
 */
export function buildDetailsSchema(category: Category) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of getCategoryFields(category)) {
    const inner = fieldSchema(field);
    shape[field.key] = z.preprocess(emptyToUndefined, field.required ? inner : inner.optional());
  }
  return z.object(shape);
}
