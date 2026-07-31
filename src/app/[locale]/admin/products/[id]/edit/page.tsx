import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const t = await getTranslations();

  const [product, categories, tags] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { tags: true },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    db.tag.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  if (!product) {
    notFound();
  }

  // Convert Decimal to number for the form
  const productForForm = {
    ...product,
    price: Number(product.price),
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.editProduct")}</h1>
      <ProductForm categories={categories} tags={tags} product={productForForm} />
    </div>
  );
}
