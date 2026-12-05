// Demo vendors for development: 3 per category. NOT real businesses.
//  - names start with "Demo", source is "demo-seed", slugs start with "demo-"
//  - phone numbers are made up (9000 + category no. + vendor no.); never put a real person's number here
//  - remove them all with: npm run db:clear-demo

export const DEMO_SOURCE = "demo-seed";

export const AREAS = ["GHUKNA", "NANDGRAM", "SIHANI", "SEWA_NAGAR", "PATEL_NAGAR"];

// Typical starting rate (rupees) for the first service of a category; other items are scaled from it.
export const BASE_RATE = {
  MARRIAGE_HALL: 60000,
  TENT_HOUSE: 15000,
  HALWAI: 350,
  DJ_BAND_DHOL: 8000,
  LIGHT_DECORATION: 12000,
  WATER_SUPPLIER: 40,
  BALLOON_DECORATOR: 3500,
  PHOOL_WALA: 9000,
  GHODI_BAGGI: 5100,
  JAGRAN_PARTY: 11000,
  PANDIT: 2100,
  BARTAN_RENT: 2500,
  MEHNDI_ARTIST: 3000,
  MAKEUP_ARTIST: 8000,
  PHOTOGRAPHER: 25000,
  CARD_PRINTING: 2500,
  OTHER: 2000,
};

export const SURNAMES = ["Sharma", "Gupta", "Verma", "Tyagi", "Chauhan", "Singh", "Yadav", "Mittal", "Saini"];

// details per category and vendor number (0..2). Keys/values match src/lib/vendor-fields.ts.
export const DEMO_DETAILS = {
  MARRIAGE_HALL: [
    { capacity: 400, venueType: ["hall"], hasAC: true, outsideCatering: true, parking: true, rooms: 4 },
    { capacity: 800, venueType: ["lawn", "hall"], hasAC: false, outsideCatering: true, outsideDecor: true, parking: true, rooms: 8 },
    { capacity: 1500, venueType: ["lawn", "farm_house"], hasAC: false, outsideCatering: false, parking: true, rooms: 12 },
  ],
  TENT_HOUSE: [
    { maxGuests: 300, items: ["chairs", "shamiyana", "gadde"] },
    { maxGuests: 800, items: ["chairs", "shamiyana", "cooler", "stage"] },
    { maxGuests: 1500, items: ["chairs", "shamiyana", "cooler", "gadde", "stage", "bartan"] },
  ],
  HALWAI: [
    { foodType: ["veg"], minPlates: 100 },
    { foodType: ["veg", "bina_pyaaz_lahsun"], minPlates: 200 },
    { foodType: ["veg", "non_veg"], minPlates: 150 },
  ],
  WATER_SUPPLIER: [
    { types: ["camper_20l"], minOrder: 10 },
    { types: ["camper_20l", "bottle"], minOrder: 25 },
    { types: ["tanker", "camper_20l"], minOrder: 1 },
  ],
  BALLOON_DECORATOR: [
    { themes: ["birthday"] },
    { themes: ["birthday", "baby_shower", "welcome_baby"] },
    { themes: ["birthday", "anniversary"] },
  ],
  PHOOL_WALA: [
    { work: ["jaimala", "gaadi_sajana"] },
    { work: ["mandap", "stage", "jaimala"] },
    { work: ["mandap", "puja", "gaadi_sajana"] },
  ],
};

export const DEMO_FUNCTIONS = [
  ["SHAADI", "SAGAI"],
  ["SHAADI", "BIRTHDAY", "GRIHA_PRAVESH"],
  ["JAGRAN", "BHANDARA", "TEHRVI", "MUNDAN"],
];
