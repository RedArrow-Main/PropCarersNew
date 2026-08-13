// Bootstrap / promote an admin user.
// Usage:  node --env-file=.env scripts/seed-admin.mjs
// (or set DATABASE_URL + ADMIN_* vars in your environment)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "..", ".env");

// Minimal .env loader (so `node scripts/seed-admin.mjs` works without --env-file)
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}

const { PrismaClient } = await import("@prisma/client");
const bcrypt = await import("bcryptjs");

const prisma = new PrismaClient();

const email = (process.env.ADMIN_EMAIL || "admin@propcarers.com").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "Admin@1234";
const username = (process.env.ADMIN_USERNAME || "admin").trim();
const firstName = process.env.ADMIN_FIRSTNAME || "Admin";
const lastName = process.env.ADMIN_LASTNAME || "User";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Add it to .env or your environment.");
  }
  if (password.length < 6) {
    throw new Error("ADMIN_PASSWORD must be at least 6 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { passwordHash, role: "ADMIN", username: existing.username },
    });
    console.log(`Promoted existing user "${email}" to ADMIN.`);
  } else {
    await prisma.user.create({
      data: { email, username, passwordHash, firstName, lastName, role: "ADMIN" },
    });
    console.log(`Created ADMIN user "${email}" (username: ${username}).`);
  }

  console.log("\nAdmin login credentials:");
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log(`  URL:      /admin/login`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
