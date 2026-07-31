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

async function seedDefaultAdmin() {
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

  const admin = await prisma.user.create({
    data: {
      email: DEFAULT_ADMIN_EMAIL,
      name: DEFAULT_ADMIN_NAME,
      passwordHash: await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10),
      role: "ADMIN",
      affiliateCode: await generateUniqueAffiliateCode(),
    },
  });

  console.log(`Default admin created: ${admin.email}`);
}

async function seedCategories() {
  const categories = [
    { name: "趋势策略", nameEn: "Trend Strategy", slug: "trend", sortOrder: 0 },
    { name: "网格策略", nameEn: "Grid Strategy", slug: "grid", sortOrder: 1 },
    { name: "套利策略", nameEn: "Arbitrage Strategy", slug: "arbitrage", sortOrder: 2 },
    { name: "高增长策略", nameEn: "Growth Strategy", slug: "growth", sortOrder: 3 },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        nameEn: category.nameEn,
        sortOrder: category.sortOrder,
      },
      create: category,
    });
  }

  console.log("Default categories seeded");
}

async function seedTags() {
  const tags = [
    { name: "MT4", nameEn: "MT4", slug: "mt4", color: "#3B82F6", sortOrder: 0 },
    { name: "MT5", nameEn: "MT5", slug: "mt5", color: "#10B981", sortOrder: 1 },
    { name: "低风险", nameEn: "Low Risk", slug: "low-risk", color: "#22C55E", sortOrder: 2 },
    { name: "中风险", nameEn: "Medium Risk", slug: "medium-risk", color: "#F59E0B", sortOrder: 3 },
    { name: "高风险", nameEn: "High Risk", slug: "high-risk", color: "#EF4444", sortOrder: 4 },
    { name: "新手友好", nameEn: "Beginner Friendly", slug: "beginner", color: "#06B6D4", sortOrder: 5 },
    { name: "专业版", nameEn: "Professional", slug: "pro", color: "#8B5CF6", sortOrder: 6 },
    { name: "外汇", nameEn: "Forex", slug: "forex", color: "#3B82F6", sortOrder: 7 },
    { name: "黄金", nameEn: "Gold", slug: "gold", color: "#F59E0B", sortOrder: 8 },
    { name: "原油", nameEn: "Crude Oil", slug: "oil", color: "#1F2937", sortOrder: 9 },
    { name: "指数", nameEn: "Index", slug: "index", color: "#6B7280", sortOrder: 10 },
  ];

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {
        name: tag.name,
        nameEn: tag.nameEn,
        color: tag.color,
        sortOrder: tag.sortOrder,
      },
      create: tag,
    });
  }

  console.log("Default tags seeded");
}

async function seedSettings() {
  const settings = [
    { key: "site_name", value: process.env.DEFAULT_SITE_NAME },
    { key: "site_name_en", value: process.env.DEFAULT_SITE_NAME_EN },
    { key: "wechat_qrcode_url", value: process.env.DEFAULT_WECHAT_QRCODE_URL },
    { key: "vip_monthly_price", value: process.env.VIP_MONTHLY_PRICE },
    { key: "vip_yearly_price", value: process.env.VIP_YEARLY_PRICE },
  ].filter((setting) => setting.value !== undefined);

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  console.log("Default settings seeded");
}

async function main() {
  console.log("Seeding database...");
  await seedDefaultAdmin();
  await seedCategories();
  await seedTags();
  await seedSettings();
  console.log("Database seeding completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
