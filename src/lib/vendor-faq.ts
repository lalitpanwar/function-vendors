/**
 * FAQ of a vendor page, written from what is filled for that vendor: an empty field gives no question.
 * Marriage venues have their own answers in lib/hall-info.ts.
 */
import type { Category } from "@prisma/client";

import { hallInfo, type Question } from "@/lib/hall-info";

/** Question per category field (keys of lib/vendor-fields.ts). */
const QUESTIONS: Partial<Record<Category, Record<string, string>>> = {
  TENT_HOUSE: { maxGuests: "कितने लोगों तक का टेंट लगाते हैं?", items: "टेंट के साथ क्या-क्या सामान मिलता है?", setupIncluded: "क्या लगाना और उठाना रेट में शामिल है?" },
  HALWAI: {
    foodType: "कैसा खाना बनाते हैं?",
    minPlates: "कम से कम कितनी प्लेट का ऑर्डर लेते हैं?",
    maxPlates: "ज़्यादा से ज़्यादा कितनी प्लेट बना सकते हैं?",
    cuisine: "क्या-क्या बनाते हैं?",
    liveCounters: "क्या लाइव काउंटर लगाते हैं?",
    staffIncluded: "क्या वेटर और बर्तन रेट में शामिल हैं?",
  },
  WATER_SUPPLIER: { types: "पानी किस में देते हैं?", minOrder: "कम से कम कितना ऑर्डर देना होता है?", homeDelivery: "क्या फंक्शन वाली जगह तक पहुँचाते हैं?", sameDay: "क्या उसी दिन डिलीवरी मिलती है?" },
  BALLOON_DECORATOR: { themes: "किस थीम की सजावट करते हैं?", setupAtVenue: "क्या हमारी जगह पर आकर लगाते हैं?" },
  PHOOL_WALA: { work: "फूलों का कौन सा काम करते हैं?", flowerType: "कैसे फूल लगाते हैं?", homeDelivery: "क्या फंक्शन वाली जगह तक पहुँचाते हैं?" },
  DJ_BAND_DHOL: { services: "क्या-क्या बजाते हैं?", crew: "टीम में कितने लोग आते हैं?", hoursIncluded: "रेट में कितने घंटे शामिल हैं?", soundIncluded: "क्या साउंड सिस्टम रेट में शामिल है?" },
  LIGHT_DECORATION: { work: "लाइट और सजावट का कौन सा काम करते हैं?", generator: "क्या जनरेटर साथ लाते हैं?" },
  GHODI_BAGGI: { items: "क्या-क्या मिलता है?", count: "कितनी घोड़ी या बग्घी हैं?" },
  JAGRAN_PARTY: { kinds: "कौन से कार्यक्रम करते हैं?", members: "टीम में कितने लोग आते हैं?", soundIncluded: "क्या साउंड सिस्टम रेट में शामिल है?" },
  PANDIT: { pujas: "कौन-कौन सी पूजा कराते हैं?", muhurat: "क्या मुहूर्त निकालते हैं?", samagri: "क्या पूजा सामग्री रेट में शामिल है?", travel: "क्या हमारे यहाँ आकर पूजा कराते हैं?" },
  BARTAN_RENT: { items: "किराये पर कौन से बर्तन मिलते हैं?", homeDelivery: "क्या पहुँचाते और वापस ले जाते हैं?" },
  MEHNDI_ARTIST: { kinds: "कैसी मेहंदी लगाते हैं?", homeVisit: "क्या घर आकर मेहंदी लगाते हैं?", teamSize: "टीम में कितने लोग हैं?" },
  MAKEUP_ARTIST: { services: "कौन सा मेकअप करते हैं?", homeVisit: "क्या घर आकर मेकअप करते हैं?", brands: "कौन से प्रोडक्ट इस्तेमाल करते हैं?" },
  PHOTOGRAPHER: { services: "फोटो और वीडियो में क्या-क्या करते हैं?", teamSize: "टीम में कितने लोग आते हैं?", deliveryDays: "फोटो कितने दिन में मिलती हैं?" },
  CARD_PRINTING: { types: "क्या-क्या छापते हैं?", minQty: "कम से कम कितने कार्ड छपवाने होते हैं?", deliveryDays: "कार्ड कितने दिन में मिलते हैं?", designIncluded: "क्या डिज़ाइन रेट में शामिल है?" },
};

type Row = { key: string; text: string; yesNo: "yes" | "no" | null };

export function vendorFaq(input: {
  category: Category;
  details: Record<string, unknown>;
  /** Formatted answers of the filled fields. */
  rows: Row[];
  /** Lowest rate, already formatted. */
  lowest: string | null;
  /** Hindi names of the areas the vendor goes to. */
  areas: string[];
}): Question[] {
  const { category, rows, lowest, areas } = input;
  const faq: Question[] = [];
  if (lowest) faq.push({ question: "रेट कितने से शुरू होता है?", answer: `${lowest} से शुरू।` });

  if (category === "MARRIAGE_HALL") faq.push(...hallInfo(input.details).questions);
  else {
    for (const [key, question] of Object.entries(QUESTIONS[category] ?? {})) {
      const row = rows.find((item) => item.key === key);
      if (row) faq.push({ question, answer: row.yesNo ? (row.yesNo === "yes" ? "हाँ।" : "नहीं।") : `${row.text}।` });
    }
    // A venue does not travel to customers.
    if (areas.length) faq.push({ question: "किन इलाकों में काम करते हैं?", answer: `${areas.join(", ")}।` });
  }

  const since = rows.find((item) => item.key === "since");
  if (since) faq.push({ question: category === "MARRIAGE_HALL" ? "यह जगह कब से चल रही है?" : "कितने साल से काम कर रहे हैं?", answer: `${since.text}।` });
  return faq;
}
