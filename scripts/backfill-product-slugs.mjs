import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const MAX_SLUG_LENGTH = 80;

function slugifyProductName(value) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");

  return slug || "product";
}

function createProductSlugBase(product) {
  const base = slugifyProductName(product.nameEn || product.name);
  if (base !== "product") {
    return base;
  }

  return `product-${product.id.slice(0, 8)}`;
}

async function createUniqueSlug(baseSlug, productId) {
  let candidate = baseSlug;
  let suffix = 2;

  while (
    await prisma.product.findFirst({
      where: {
        slug: candidate,
        NOT: { id: productId },
      },
      select: { id: true },
    })
  ) {
    const suffixText = `-${suffix}`;
    candidate = `${baseSlug.slice(0, MAX_SLUG_LENGTH - suffixText.length)}${suffixText}`;
    suffix += 1;
  }

  return candidate;
}

async function main() {
  const products = await prisma.product.findMany({
    where: { slug: null },
    select: {
      id: true,
      name: true,
      nameEn: true,
    },
  });

  for (const product of products) {
    const slug = await createUniqueSlug(createProductSlugBase(product), product.id);
    await prisma.product.update({
      where: { id: product.id },
      data: { slug },
    });
    console.log(`Updated ${product.id}: ${slug}`);
  }

  console.log(`Backfilled ${products.length} product slug(s).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
