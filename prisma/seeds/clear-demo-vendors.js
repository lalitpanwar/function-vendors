import prisma from "../../src/lib/prisma.js";
import { DEMO_SOURCE } from "./data/demo-vendors.data.js";

// Deletes every vendor created by the demo seed (prices go with them).
try {
  const result = await prisma.vendor.deleteMany({ where: { source: DEMO_SOURCE } });
  console.log(`🧹 Removed ${result.count} demo vendors.`);
} finally {
  await prisma.$disconnect();
}
