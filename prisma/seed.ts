import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const adminPasswordHash = bcrypt.hashSync("Admin123456", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: {},
    create: {
      email: "admin@gmail.com",
      name: "Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });
  console.log("Created admin user:", admin.email);

  const categories = [
    { name: "趋势策略", nameEn: "Trend Strategy", slug: "trend", sortOrder: 1 },
    { name: "网格策略", nameEn: "Grid Strategy", slug: "grid", sortOrder: 2 },
    { name: "套利策略", nameEn: "Arbitrage Strategy", slug: "arbitrage", sortOrder: 3 },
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
  console.log("Created categories");

  const tags = [
    { name: "MT4", nameEn: "MT4", slug: "mt4", color: "#3B82F6", sortOrder: 1 },
    { name: "MT5", nameEn: "MT5", slug: "mt5", color: "#10B981", sortOrder: 2 },
    { name: "低风险", nameEn: "Low Risk", slug: "low-risk", color: "#22C55E", sortOrder: 3 },
    { name: "中风险", nameEn: "Medium Risk", slug: "medium-risk", color: "#F59E0B", sortOrder: 4 },
    { name: "高风险", nameEn: "High Risk", slug: "high-risk", color: "#EF4444", sortOrder: 5 },
    { name: "新手友好", nameEn: "Beginner Friendly", slug: "beginner", color: "#06B6D4", sortOrder: 6 },
    { name: "专业版", nameEn: "Professional", slug: "pro", color: "#8B5CF6", sortOrder: 7 },
    { name: "外汇", nameEn: "Forex", slug: "forex", color: "#3B82F6", sortOrder: 8 },
    { name: "黄金", nameEn: "Gold", slug: "gold", color: "#F59E0B", sortOrder: 9 },
    { name: "原油", nameEn: "Crude Oil", slug: "oil", color: "#1F2937", sortOrder: 10 },
    { name: "指数", nameEn: "Index", slug: "index", color: "#6B7280", sortOrder: 11 },
    { name: "高频", nameEn: "High Frequency", slug: "high-freq", color: "#F97316", sortOrder: 12 },
    { name: "低频", nameEn: "Low Frequency", slug: "low-freq", color: "#84CC16", sortOrder: 13 },
    { name: "全天候", nameEn: "All Weather", slug: "all-weather", color: "#14B8A6", sortOrder: 14 },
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
  console.log("Created tags");

  const settings = [
    { key: "site_name", value: "EA Hub" },
    { key: "site_name_en", value: "EA Hub" },
    { key: "wechat_qrcode_url", value: "" },
    { key: "vip_monthly_price", value: "250" },
    { key: "vip_yearly_price", value: "800" },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }
  console.log("Created settings");

  console.log("Database seeding completed!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
