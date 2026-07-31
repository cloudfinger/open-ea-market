import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const t = await getTranslations();

  const [categories, tags] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    db.tag.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.addProduct")}</h1>
      <ProductForm categories={categories} tags={tags} />
    </div>
  );
}
