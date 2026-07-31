const { randomBytes } = require("node:crypto");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

const prisma = new PrismaClient();

const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL?.trim().toLowerCase();
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD;
const DEFAULT_ADMIN_NAME = process.env.DEFAULT_ADMIN_NAME?.trim();
const RESET_PASSWORD = process.env.DEFAULT_ADMIN_RESET_PASSWORD === "true";

function createAffiliateCodeCandidate(length = 8) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(length);
  let code = "";

  for (const byte of bytes) {
    code += alphabet[byte % alphabet.length];
  }

  return code;
}

async function generateUniqueAffiliateCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = createAffiliateCodeCandidate();
    const existingCode = await prisma.user.findUnique({
      where: { affiliateCode: code },
      select: { id: true },
    });

    if (!existingCode) {
      return code;
    }
  }

  throw new Error("Unable to generate a unique affiliate code");
}

async function main() {
  if (!DEFAULT_ADMIN_EMAIL || !DEFAULT_ADMIN_PASSWORD || !DEFAULT_ADMIN_NAME) {
    console.log(
      "Default admin skipped: DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD, or DEFAULT_ADMIN_NAME is not set."
    );
    return;
  }

  if (DEFAULT_ADMIN_PASSWORD.length < 8) {
    throw new Error("DEFAULT_ADMIN_PASSWORD must be at least 8 characters.");
  }

  const existingAdmin = await prisma.user.findUnique({
    where: { email: DEFAULT_ADMIN_EMAIL },
    select: {
      id: true,
      email: true,
      role: true,
      affiliateCode: true,
    },
  });

  if (existingAdmin) {
    const data = {
      name: DEFAULT_ADMIN_NAME,
      role: "ADMIN",
      affiliateCode: existingAdmin.affiliateCode || (await generateUniqueAffiliateCode()),
    };

    if (RESET_PASSWORD) {
      data.passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
    }

    await prisma.user.update({
      where: { id: existingAdmin.id },
      data,
    });

    console.log(
      RESET_PASSWORD
        ? `Default admin updated and password reset: ${existingAdmin.email}`
        : `Default admin already exists: ${existingAdmin.email}`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
  const affiliateCode = await generateUniqueAffiliateCode();

  const admin = await prisma.user.create({
    data: {
      email: DEFAULT_ADMIN_EMAIL,
      name: DEFAULT_ADMIN_NAME,
      passwordHash,
      role: "ADMIN",
      affiliateCode,
    },
  });

  console.log(`Default admin created: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error("Default admin setup failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
