import { usersData } from "./data/users.data.js";
import { hashPassword } from "../../src/lib/bcrypt.js";

const MIN_PRODUCTION_PASSWORD_LENGTH = 10;

/** The password to store for a new user, or throws when production rules are not met. */
export function resolveSeedPassword(user, { production, env = process.env }) {
  const fromEnv = env[user.passwordEnv];

  if (!production) return fromEnv || user.password;

  if (!fromEnv) {
    throw new Error(
      `Production seeding needs ${user.passwordEnv} (the password for ${user.email}). Example: ` +
        `SEED_PRODUCTION=true ${user.passwordEnv}="<a strong password>" npx prisma db seed`,
    );
  }
  if (fromEnv.length < MIN_PRODUCTION_PASSWORD_LENGTH) {
    throw new Error(`${user.passwordEnv} must be at least ${MIN_PRODUCTION_PASSWORD_LENGTH} characters.`);
  }
  return fromEnv;
}

export async function seedUsers(prisma, { env = process.env } = {}) {
  const production = env.SEED_PRODUCTION === "true";
  console.log(`🌱 Seeding Users${production ? " (PRODUCTION mode)" : ""}...`);

  if (!production) {
    console.warn("⚠️  Local mode: default passwords from users.data.js are used. Never seed a live database this way.");
  }

  for (const user of usersData) {
    if (production && user.demo) {
      console.log(`↷ Skipping demo user ${user.email} in production.`);
      continue;
    }

    const password = resolveSeedPassword(user, { production, env });
    const passwordHash = await hashPassword(password);

    await prisma.user.upsert({
      where: { email: user.email },

      // An existing account keeps its password: re-running the seed must never reset it.
      update: {
        name: user.name,
        phone: user.phone,
        phoneVerified: user.phoneVerified,
        isActive: user.isActive,
      },

      create: {
        name: user.name,
        phone: user.phone,
        phoneVerified: user.phoneVerified,
        email: user.email,
        isActive: user.isActive,
        passwordHash,
      },
    });
  }

  console.log("✅ Users Seeded");
}
