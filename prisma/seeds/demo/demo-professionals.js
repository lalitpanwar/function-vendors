/**
 * Demo marketplace data — NOT part of the regular `prisma db seed` run.
 *
 * Creates ~20 ACTIVE (verified) professionals across a few cities, with
 * professions, priced services, addresses and service areas, so the
 * marketplace pages have something realistic to render while testing.
 *
 * Every demo account uses a phone starting with DEMO_PHONE_PREFIX, which is
 * how --clean finds them again. Safe to re-run: existing demo phones are
 * skipped.
 *
 *   node --env-file=.env prisma/seeds/demo/demo-professionals.js          # add demo data
 *   node --env-file=.env prisma/seeds/demo/demo-professionals.js --clean  # remove it again
 */

import prisma from "../../../src/lib/prisma.js";

const DEMO_PHONE_PREFIX = "90000000";

// [name, profession, city, localities ([] = entire city), experience, bio, call type]
const DEMO_PROFESSIONALS = [
  ["Ramesh Kumar", "electrician", "ghaziabad", ["nandgram", "sihani"], 12, "Home wiring, fan and switchboard work. Neat job, fair price.", "VIDEO"],
  ["Anil Sharma", "electrician", "ghaziabad", ["nandgram"], 8, "Quick repairs for homes and shops. Available on Sundays too.", "AUDIO"],
  ["Mohd. Salim", "electrician", "ghaziabad", [], 15, "Full house wiring and MCB fitting across Ghaziabad.", "VIDEO"],
  ["Vikas Tyagi", "plumber", "ghaziabad", ["nandgram", "ghukna"], 6, "Leakage, tap and bathroom fitting work.", "VIDEO"],
  ["Deepak Chauhan", "plumber", "ghaziabad", [], 10, "Pipeline and tank work for houses and societies.", "AUDIO"],
  ["Sunil Vishwakarma", "carpenter", "ghaziabad", ["sihani"], 18, "Furniture repair, modular fitting and new doors.", "VIDEO"],
  ["Pappu Yadav", "painter", "ghaziabad", ["nandgram", "sihani", "ghukna"], 9, "Wall painting, texture and waterproofing.", "AUDIO"],
  ["Rahul Verma", "electrician", "noida", [], 7, "Inverter, wiring and appliance points.", "VIDEO"],
  ["Imran Khan", "plumber", "noida", [], 11, "All plumbing work in Noida sectors.", "VIDEO"],
  ["Manoj Saini", "electrician", "jaipur", ["malviya-nagar", "vaishali-nagar"], 13, "Experienced electrician for homes and offices.", "VIDEO"],
  ["Kailash Meena", "plumber", "jaipur", ["malviya-nagar"], 5, "Leakage and fitting work, same-day visits.", "AUDIO"],
  ["Gopal Jangid", "carpenter", "jaipur", [], 20, "Wooden furniture, doors and repairs. 20 years of work.", "VIDEO"],
  ["Shankar Kumawat", "painter", "jaipur", ["vaishali-nagar"], 8, "Interior and exterior painting.", "VIDEO"],
  ["Santosh Patil", "electrician", "mumbai", ["andheri", "bandra"], 14, "Wiring, fans and lights. Society work welcome.", "VIDEO"],
  ["Nitin Jadhav", "plumber", "mumbai", ["andheri"], 9, "Bathroom and kitchen plumbing.", "AUDIO"],
  ["Rafiq Shaikh", "carpenter", "mumbai", ["bandra"], 16, "Furniture repair and door installation.", "VIDEO"],
  ["Sachin More", "painter", "pune", ["kothrud"], 10, "Wall painting and waterproofing in Pune.", "VIDEO"],
  ["Amit Kulkarni", "electrician", "pune", ["kothrud"], 6, "Electrical repairs, quick response.", "AUDIO"],
  ["Ravi Prajapati", "painter", "noida", [], 4, null, "AUDIO"],
  ["Harish Rawat", "carpenter", "ghaziabad", ["ghukna"], 7, "Furniture repair at your home.", "VIDEO"],
];

// Rough price per service slug; each pro gets ±20% so cards differ.
const BASE_PRICES = {
  "fan-installation": 249,
  "wiring-repair": 399,
  "switchboard-repair": 199,
  "tap-repair": 149,
  "pipe-leakage-fix": 299,
  "furniture-repair": 499,
  "door-installation": 1499,
  "wall-painting": 2499,
  waterproofing: 3999,
};

function demoPhone(index) {
  return `${DEMO_PHONE_PREFIX}${String(index + 1).padStart(2, "0")}`;
}

async function nextProfessionalCode() {
  const last = await prisma.professional.findFirst({ orderBy: { professionalCode: "desc" }, select: { professionalCode: true } });
  const lastNumber = last ? Number(last.professionalCode.replace(/\D/g, "")) : 0;
  return `PRF${String(lastNumber + 1).padStart(6, "0")}`;
}

async function seed() {
  const professionalRole = await prisma.role.findUnique({ where: { code: "PROFESSIONAL" } });
  if (!professionalRole) throw new Error("PROFESSIONAL role missing — run the regular seed first.");

  let created = 0;
  for (const [index, [name, professionSlug, citySlug, localitySlugs, experience, bio, callType]] of DEMO_PROFESSIONALS.entries()) {
    const phone = demoPhone(index);
    if (await prisma.user.findUnique({ where: { phone } })) continue;

    const profession = await prisma.profession.findUnique({
      where: { slug: professionSlug },
      include: { professionServices: true },
    });
    const city = await prisma.city.findFirst({ where: { slug: citySlug } });
    if (!profession || !city) {
      console.warn(`skip ${name}: missing ${!profession ? `profession ${professionSlug}` : `city ${citySlug}`}`);
      continue;
    }
    const localities = await prisma.locality.findMany({ where: { cityId: city.id, slug: { in: localitySlugs } } });

    const verifiedAt = new Date(Date.now() - index * 3 * 24 * 60 * 60 * 1000);
    const priceFactor = 0.8 + ((index * 7) % 5) / 10;

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          phone,
          phoneVerified: true,
          registrationSource: "ADMIN",
          roles: { create: { roleId: professionalRole.id } },
        },
      });

      await tx.professional.create({
        data: {
          userId: user.id,
          professionalCode: await nextProfessionalCode(),
          bio,
          experience,
          status: "ACTIVE",
          verificationCallType: callType,
          verificationDocumentType: callType === "VIDEO" ? "AADHAAR" : null,
          nameAddressConfirmed: callType === "AUDIO",
          verificationRemarks: "Demo data — verified for testing.",
          verifiedAt,
          publishedAt: verifiedAt,
          professions: { create: { professionId: profession.id, experience, isPrimary: true } },
          services: {
            create: profession.professionServices.map((service) => ({
              serviceId: service.id,
              price: Math.round(((BASE_PRICES[service.slug] ?? 299) * priceFactor) / 10) * 10,
            })),
          },
          address: {
            create: {
              stateId: city.stateId,
              cityId: city.id,
              localityId: localities[0]?.id ?? null,
              addressLine1: `House ${100 + index}, Main Road`,
              pincode: "000000",
            },
          },
          serviceAreas: {
            create:
              localities.length > 0
                ? localities.map((locality) => ({ stateId: city.stateId, cityId: city.id, localityId: locality.id }))
                : [{ stateId: city.stateId, cityId: city.id, coversEntireCity: true }],
          },
        },
      });
    });
    created += 1;
  }

  console.log(`✅ Demo professionals created: ${created} (skipped ${DEMO_PROFESSIONALS.length - created} existing/invalid)`);
}

async function clean() {
  const users = await prisma.user.findMany({
    where: { phone: { startsWith: DEMO_PHONE_PREFIX } },
    select: { id: true, professional: { select: { id: true } } },
  });
  const professionalIds = users.map((u) => u.professional?.id).filter(Boolean);

  await prisma.$transaction([
    // ProfessionalProfession has no onDelete cascade, so clear it explicitly first.
    prisma.professionalProfession.deleteMany({ where: { professionalId: { in: professionalIds } } }),
    prisma.lead.deleteMany({ where: { professionalId: { in: professionalIds } } }),
    prisma.user.deleteMany({ where: { id: { in: users.map((u) => u.id) } } }),
  ]);

  console.log(`🧹 Removed ${users.length} demo professionals`);
}

try {
  await (process.argv.includes("--clean") ? clean() : seed());
} catch (error) {
  console.error("❌ Demo seed failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
