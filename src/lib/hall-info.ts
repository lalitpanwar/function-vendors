/**
 * What families check first in a marriage hall, built from Vendor.details.
 * Only answered fields are used: an empty field is "not asked", never "no".
 */
type Details = Record<string, unknown>;

export type Facility = { label: string; yes: boolean };
export type Question = { question: string; answer: string };

const num = (value: unknown) => (typeof value === "number" ? value : null);
const bool = (value: unknown) => (typeof value === "boolean" ? value : null);
const count = (value: number) => value.toLocaleString("en-IN");

const DJ: Record<string, [short: string, answer: string, yes: boolean]> = {
  till_10_pm: ["DJ: रात 10 बजे तक", "रात 10 बजे तक।", true],
  indoor_after_10_pm: ["DJ: 10 बजे के बाद सिर्फ़ बंद हॉल में", "10 बजे के बाद सिर्फ़ बंद हॉल में, धीमी आवाज़ में।", true],
  no_dj: ["DJ मना है", "नहीं, DJ मना है।", false],
};

const ALCOHOL: Record<string, [short: string, answer: string, yes: boolean]> = {
  not_allowed: ["शराब मना है", "नहीं।", false],
  only_with_licence: ["शराब: सिर्फ़ लाइसेंस के साथ", "सिर्फ़ सरकारी लाइसेंस के साथ।", true],
};

function catering(details: Details): [short: string, answer: string, yes: boolean] | null {
  const own = bool(details.inhouseCatering);
  const outside = bool(details.outsideCatering);
  if (own && outside) return ["खाना: हॉल का या बाहर का", "हाँ। हॉल की अपनी कैटरिंग भी है।", true];
  if (outside) return ["बाहर का हलवाई बुला सकते हैं", "हाँ।", true];
  if (own && outside === false) return ["खाना सिर्फ़ हॉल की कैटरिंग का", "नहीं, खाना हॉल की कैटरिंग का होता है।", true];
  if (own) return ["हॉल की अपनी कैटरिंग", "हॉल की अपनी कैटरिंग है। बाहर के लिए फोन पर पूछें।", true];
  if (outside === false) return ["बाहर का हलवाई मना है", "नहीं।", false];
  return null;
}

export function hallInfo(details: Details): { facilities: Facility[]; questions: Question[] } {
  const facilities: Facility[] = [];
  const questions: Question[] = [];
  const add = (label: string, yes: boolean) => facilities.push({ label, yes });
  const ask = (question: string, answer: string) => questions.push({ question, answer });

  const inHall = num(details.capacity);
  const onLawn = num(details.lawnCapacity);
  if (inHall || onLawn) {
    ask("कितने लोगों का इंतज़ाम हो सकता है?", [inHall && `हॉल में ${count(inHall)}`, onLawn && `लॉन में ${count(onLawn)}`].filter(Boolean).join(", ") + " लोग।");
  }

  const fullAC = bool(details.hasAC);
  const stageAC = bool(details.acStage);
  if (fullAC !== null || stageAC !== null) {
    ask(
      "क्या AC हॉल है?",
      fullAC ? "हाँ, पूरा हॉल AC है।" : stageAC ? "सिर्फ़ वरमाला वाला हॉल AC है।" : "नहीं।",
    );
    if (stageAC !== null) add("वरमाला के लिए AC हॉल", stageAC);
  }

  const rooms = num(details.rooms);
  const couple = bool(details.coupleRoom);
  if (couple !== null) add("दूल्हा-दुल्हन का कमरा", couple);
  if (rooms !== null || couple !== null) {
    ask(
      "गेस्ट रूम और दूल्हा-दुल्हन का कमरा मिलता है?",
      [rooms !== null && (rooms > 0 ? `${count(rooms)} गेस्ट रूम।` : "गेस्ट रूम नहीं।"), couple !== null && (couple ? "दूल्हा-दुल्हन का अलग कमरा है।" : "दूल्हा-दुल्हन का अलग कमरा नहीं।")].filter(Boolean).join(" "),
    );
  }

  const parking = bool(details.parking);
  const cars = num(details.carParking);
  if (parking !== null || cars !== null) {
    const has = cars !== null ? cars > 0 : parking === true;
    add(has ? (cars ? `पार्किंग: ${count(cars)} कार` : "कार पार्किंग") : "पार्किंग नहीं", has);
    ask("कार पार्किंग है?", has ? (cars ? `हाँ, ${count(cars)} कार।` : "हाँ।") : "नहीं।");
  }

  const dj = DJ[String(details.djTime)];
  if (dj) {
    add(dj[0], dj[2]);
    ask("DJ कब तक बज सकता है?", dj[1]);
  }

  const food = catering(details);
  if (food) {
    add(food[0], food[2]);
    ask("क्या बाहर का हलवाई बुला सकते हैं?", food[1]);
  }

  const alcohol = ALCOHOL[String(details.alcohol)];
  if (alcohol) {
    add(alcohol[0], alcohol[2]);
    ask("क्या शराब की इजाज़त है?", alcohol[1]);
  }

  const backup = bool(details.powerBackup);
  if (backup !== null) add(backup ? "जनरेटर / पावर बैकअप" : "जनरेटर नहीं", backup);

  return { facilities, questions };
}

/** Plain meaning of each venue type, keyed by the stored venueType value. */
export const VENUE_KINDS = [
  { value: "marriage_home", name: "मैरिज होम", text: "हॉल या आँगन और कुछ कमरे। कम बजट में पूरी शादी के लिए।" },
  { value: "hall", name: "बैंक्वेट हॉल", text: "बंद और सजा हुआ हॉल। सगाई, रिसेप्शन और बर्थडे के लिए।" },
  { value: "lawn", name: "लॉन", text: "खुली घास वाली जगह या गार्डन। ज़्यादा मेहमानों के लिए।" },
  { value: "farm_house", name: "फार्म हाउस", text: "शहर से थोड़ा बाहर बड़ी खुली जगह और कमरे। बड़ी शादी के लिए।" },
  { value: "dharamshala", name: "धर्मशाला", text: "सादी और सस्ती जगह। छोटे फंक्शन, भंडारा या तेरहवीं के लिए।" },
];
