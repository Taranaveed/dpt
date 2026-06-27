import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

function getConnectionString(): string {
  if (process.env.DIRECT_DATABASE_URL) return process.env.DIRECT_DATABASE_URL;
  const url = process.env.DATABASE_URL ?? "";
  if (url.startsWith("prisma+postgres://")) {
    try {
      const apiKey = new URL(url).searchParams.get("api_key");
      if (apiKey) {
        const decoded = JSON.parse(Buffer.from(apiKey, "base64").toString("utf-8"));
        if (decoded.databaseUrl) return decoded.databaseUrl;
      }
    } catch {
      // ignore
    }
  }
  return url;
}

const pool = new Pool({ connectionString: getConnectionString() });
const adapter = new PrismaPg(pool);
const db = new PrismaClient({ adapter });

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 12);

  // Remove seeded demo doctor accounts (keep admin)
  const removed = await db.user.deleteMany({
    where: {
      role: "DOCTOR",
      email: { endsWith: "@yrpphysio.demo" },
    },
  });
  if (removed.count > 0) {
    console.log(`✓ Removed ${removed.count} demo doctor account(s)`);
  }

  const admin = await db.user.upsert({
    where: { email: "admin@yrpphysio.demo" },
    update: { name: "Platform Admin", role: "ADMIN" },
    create: {
      email: "admin@yrpphysio.demo",
      name: "Platform Admin",
      password: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  console.log(`✓ Admin user (${admin.email})`);
  console.log("\nSeed complete. Admin login: admin@yrpphysio.demo / Admin123!");
  console.log("Doctors must register via /auth/register and complete profile for admin approval.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
    await pool.end();
  });
