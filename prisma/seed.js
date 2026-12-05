console.log("🔥 Seed.js is running");
import { seedDatabase } from "./seeds/index.js";

try {
  await seedDatabase();
  console.log("✅ Database seeded successfully.");
} catch (error) {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
}