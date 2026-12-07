import {
  AREAS,
  BASE_RATE,
  DEMO_DETAILS,
  DEMO_FUNCTIONS,
  DEMO_SOURCE,
  SURNAMES,
} from "./data/demo-vendors.data.js";
import { ADMIN_EMAIL } from "./data/users.data.js";

const LABEL = (code) =>
  code
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

/** Round to a friendly figure: 1,234 -> 1,200; 56,789 -> 57,000. */
function nice(value) {
  const step = value >= 20000 ? 1000 : value >= 2000 ? 100 : value >= 200 ? 50 : value >= 50 ? 5 : 1;
  return Math.max(1, Math.round(value / step) * step);
}

// 3 approved demo vendors in every category, with services and products from the catalog.
export async function seedDemoVendors(prisma) {
  console.log("🌱 Seeding demo vendors (3 per category)...");

  const admin = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } });
  const categories = (await prisma.catalogItem.findMany({ select: { category: true }, distinct: ["category"] })).map((row) => row.category);
  const allCategories = Object.keys(BASE_RATE).filter((category) => category !== "OTHER");
  let created = 0;

  for (const [categoryIndex, category] of allCategories.entries()) {
    if (!categories.includes(category)) continue;

    const items = await prisma.catalogItem.findMany({
      where: { category, isActive: true, isApproved: true },
      orderBy: [{ kind: "asc" }, { sortOrder: "asc" }],
    });
    const services = items.filter((item) => item.kind === "SERVICE");
    const products = items.filter((item) => item.kind === "PRODUCT");
    const categorySlug = category.toLowerCase().replace(/_/g, "-");

    for (let n = 0; n < 3; n++) {
      const slug = `demo-${categorySlug}-${n + 1}`;
      if (await prisma.vendor.findUnique({ where: { slug } })) continue;

      // Vendor 1 is the cheapest, 3 the priciest.
      const scale = [0.85, 1.1, 1.5][n];
      const picked = [...services.slice(n % 2, (n % 2) + 3), ...products.slice(0, n === 0 ? 1 : 2)];
      const prices = picked.map((item, index) => {
        // Each next item is a bit cheaper than the first one.
        const min = nice(BASE_RATE[category] * scale * (item.kind === "PRODUCT" ? 0.6 : 1 - index * 0.12));
        return { catalogItemId: item.id, min, max: n === 2 ? nice(min * 1.4) : null, unit: item.defaultUnit ?? "per function" };
      });

      const area = AREAS[(categoryIndex + n) % AREAS.length];
      const surname = SURNAMES[(categoryIndex * 3 + n) % SURNAMES.length];
      const phone = `9000${String(categoryIndex + 1).padStart(2, "0")}000${n + 1}`;

      await prisma.vendor.create({
        data: {
          name: `Demo ${surname} ${LABEL(category)}`,
          slug,
          category,
          phone,
          whatsapp: phone,
          area,
          address: "Demo address, Ghaziabad",
          serviceArea: AREAS.slice(0, 2 + n),
          functions: DEMO_FUNCTIONS[n],
          description: "Demo vendor, sirf test ke liye. Asli business nahi hai.",
          source: DEMO_SOURCE,
          details: { ...(DEMO_DETAILS[category]?.[n] ?? {}), since: [2012, 2018, 2021][(categoryIndex + n) % 3] },
          verified: n !== 2,
          plan: n === 1 ? "FEATURED" : "FREE",
          status: "APPROVED",
          createdById: admin?.id ?? null,
          approvedById: admin?.id ?? null,
          approvedAt: new Date(),
          prices: { create: prices },
        },
      });
      created++;
    }
  }

  console.log(`✅ Demo vendors seeded (${created} new)`);
}
