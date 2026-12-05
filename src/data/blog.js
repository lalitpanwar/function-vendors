/**
 * Blog constants and UI copy. Posts are written in Sanity in English or
 * Hindi; the page chrome (buttons, labels) follows each post's own language,
 * so a Hindi article never shows English labels around it.
 */

export const BLOG_LANGUAGES = [
  { code: "en", label: "English", locale: "en-IN" },
  { code: "hi", label: "हिन्दी", locale: "hi-IN" },
];

export const BLOG_LANGUAGE_CODES = BLOG_LANGUAGES.map((language) => language.code);
export const DEFAULT_BLOG_LANGUAGE = "en";

export const BLOG_PAGE_SIZE = 12;
export const BLOG_RELATED_COUNT = 3;
export const WORDS_PER_MINUTE = 200;

export function getBlogLanguage(code) {
  return BLOG_LANGUAGES.find((language) => language.code === code) ?? BLOG_LANGUAGES[0];
}

export const BLOG_COPY = {
  en: {
    readArticle: "Read article",
    indexEyebrow: "Blog",
    indexTitle: "Guides for hiring local professionals",
    indexSubtitle: "Costs, checklists and tips for getting home repairs done right.",
    emptyTitle: "No articles yet",
    emptyText: "New guides are on the way. Meanwhile, find a verified professional near you.",
    newer: "← Newer",
    older: "Older →",
    pageOf: (page, total) => `Page ${page} of ${total}`,
    published: "Published",
    viewProfile: "View full profile",
    authorEyebrow: "Author",
    articlesBy: (name) => `Articles by ${name}`,
    noArticlesByAuthor: "No articles from this author in English yet.",
    youAreHere: "You are here:",
    updated: "Last updated",
    aboutAuthor: "Written by",
    experience: (years) => `${years}+ years of experience`,
    minRead: (minutes) => `${minutes} min read`,
    by: "By",
    related: "More to read",
    alsoIn: "Also available in",
    ctaTitle: "Need a trusted professional?",
    ctaText: "Every professional on Hathodi is checked on a call. Compare prices and call directly.",
    advisorEyebrow: "Technical advice",
    advisorWhy: (name) =>
      `The technical information in this article was shared by ${name}, who works in this trade every day. The article itself was written by our team.`,
    advisorProfile: "View profile",
    advisorNotListed: "Not listed on Hathodi",
    safetyNote: "This article is for general guidance only. Do not try risky work yourself (electrical wiring, gas, or anything that holds up a building) — get a trained professional to do it.",
    ctaButton: "Find a professional",
    home: "Home",
    blog: "Blog",
  },
  hi: {
    readArticle: "लेख पढ़ें",
    indexEyebrow: "ब्लॉग",
    indexTitle: "सही कारीगर चुनने की गाइड",
    indexSubtitle: "घर के काम के रेट, चेकलिस्ट और काम की बातें।",
    emptyTitle: "अभी कोई लेख नहीं",
    emptyText: "नई गाइड जल्द आ रही हैं। तब तक अपने पास का जाँचा हुआ प्रोफेशनल खोजिए।",
    newer: "← नए लेख",
    older: "पुराने लेख →",
    pageOf: (page, total) => `पेज ${page} / ${total}`,
    published: "प्रकाशित",
    viewProfile: "पूरी प्रोफ़ाइल देखें",
    authorEyebrow: "लेखक",
    articlesBy: (name) => `${name} के लेख`,
    noArticlesByAuthor: "इस लेखक का हिंदी में अभी कोई लेख नहीं।",
    youAreHere: "आप यहाँ हैं:",
    updated: "अंतिम अपडेट",
    aboutAuthor: "लेखक",
    experience: (years) => `${years}+ वर्षों का अनुभव`,
    minRead: (minutes) => `${minutes} मिनट में पढ़ें`,
    by: "लेखक",
    related: "और पढ़ें",
    alsoIn: "यह लेख इस भाषा में भी उपलब्ध है",
    ctaTitle: "भरोसेमंद कारीगर चाहिए?",
    ctaText: "हथौड़ी पर हर प्रोफेशनल की कॉल पर जाँच होती है। रेट देखिए और सीधे कॉल कीजिए।",
    advisorEyebrow: "तकनीकी सलाह",
    advisorWhy: (name) =>
      `इस लेख में दी गई तकनीकी जानकारी ${name} ने बताई है, जो रोज़ इसी काम में लगे रहते हैं। लेख हमारी टीम ने लिखा है।`,
    advisorProfile: "प्रोफ़ाइल देखें",
    advisorNotListed: "हथौड़ी पर सूचीबद्ध नहीं",
    safetyNote: "यह लेख सिर्फ़ सामान्य जानकारी के लिए है। जोखिम वाले काम खुद न करें (बिजली की वायरिंग, गैस, या मकान को सहारा देने वाला ढाँचा) — इन्हें किसी प्रशिक्षित कारीगर से ही करवाएँ।",
    ctaButton: "प्रोफेशनल खोजें",
    home: "होम",
    blog: "ब्लॉग",
  },
};

/** Label on the pill that switches to the other language (always named in that language). */
export const SWITCH_TO_LABEL = {
  en: "Read in English",
  hi: "हिन्दी में पढ़ें",
};

export function getBlogCopy(code) {
  return BLOG_COPY[code] ?? BLOG_COPY[DEFAULT_BLOG_LANGUAGE];
}
