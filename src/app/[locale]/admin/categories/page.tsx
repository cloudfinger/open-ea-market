import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { CategoriesManagement } from "@/components/admin/categories-management";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const t = await getTranslations();

  const categories = await db.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.categories")}</h1>

      <CategoriesManagement categories={categories} />
    </div>
  );
}
