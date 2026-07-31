import { db } from "@/lib/db";

const MAX_SLUG_LENGTH = 80;

export function slugifyProductName(value: string): string {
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

export function createProductSlugBase(product: {
  id?: string | null;
  name: string;
  nameEn?: string | null;
}): string {
  const base = slugifyProductName(product.nameEn || product.name);
  if (base !== "product" || !product.id) {
    return base;
  }

  return `product-${product.id.slice(0, 8)}`;
}

export async function createUniqueProductSlug(
  baseSlug: string,
  currentProductId?: string
): Promise<string> {
  let candidate = baseSlug;
  let suffix = 2;

  while (
    await db.product.findFirst({
      where: {
        slug: candidate,
        ...(currentProductId ? { NOT: { id: currentProductId } } : {}),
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
