import { getTranslations } from "next-intl/server";
import { Prisma } from "@prisma/client";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Separator } from "@/components/ui/separator";

interface ProductsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    tag?: string;
    search?: string;
    sort?: string;
  }>;
}

export default async function ProductsPage({ params, searchParams }: ProductsPageProps) {
  const { locale } = await params;
  const { category, tag, search, sort } = await searchParams;
  const t = await getTranslations();
  const isEnglish = locale === "en";

  // Build filter conditions
  const where: Prisma.ProductWhereInput = {
    isActive: true,
  };

  if (category) {
    where.category = { slug: category };
  }

  if (tag) {
    where.tags = {
      some: {
        tag: { slug: tag },
      },
    };
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { nameEn: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { descriptionEn: { contains: search, mode: "insensitive" } },
    ];
  }

  // Build sort order
  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price-low") orderBy = { price: "asc" };
  if (sort === "price-high") orderBy = { price: "desc" };
  if (sort === "popular") orderBy = { downloadCount: "desc" };

  // Fetch products
  const products = await db.product.findMany({
    where,
    include: {
      category: true,
      tags: {
        include: { tag: true },
      },
    },
    orderBy,
  });

  // Fetch categories for filter
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
  });

  // Fetch tags for filter
  const tags = await db.tag.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="container py-8 px-4 md:px-6">
      <h1 className="text-3xl font-bold mb-6">{t("products.title")}</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:w-64 shrink-0">
          <div className="space-y-6">
            {/* Categories */}
            <div>
              <h3 className="font-semibold mb-3">{t("products.category")}</h3>
              <div className="space-y-2">
                <Link
                  href={`/${locale}/products`}
                  className={`block text-sm ${!category ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {t("products.allCategories")}
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/${locale}/products?category=${cat.slug}`}
                    className={`block text-sm ${category === cat.slug ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {isEnglish && cat.nameEn ? cat.nameEn : cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <Separator />

            {/* Tags */}
            <div>
              <h3 className="font-semibold mb-3">{t("products.tags")}</h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Link
                    key={t.id}
                    href={`/${locale}/products?tag=${t.slug}`}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                      tag === t.slug
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                    style={
                      tag !== t.slug && t.color
                        ? { backgroundColor: t.color + "20", color: t.color }
                        : undefined
                    }
                  >
                    {isEnglish && t.nameEn ? t.nameEn : t.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {/* Sort Options */}
          <div className="flex justify-between items-center mb-6">
            <div className="text-sm text-muted-foreground">
              {t("products.productCount", { count: products.length })}
            </div>
            <div className="flex gap-2">
              <Link
                href={`/${locale}/products?sort=newest${category ? `&category=${category}` : ""}${tag ? `&tag=${tag}` : ""}`}
                className={`text-sm px-3 py-1 rounded ${sort === "newest" || !sort ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
              >
                {t("products.newest")}
              </Link>
              <Link
                href={`/${locale}/products?sort=popular${category ? `&category=${category}` : ""}${tag ? `&tag=${tag}` : ""}`}
                className={`text-sm px-3 py-1 rounded ${sort === "popular" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
              >
                {t("products.popular")}
              </Link>
              <Link
                href={`/${locale}/products?sort=price-low${category ? `&category=${category}` : ""}${tag ? `&tag=${tag}` : ""}`}
                className={`text-sm px-3 py-1 rounded ${sort === "price-low" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
              >
                {t("products.priceLow")}
              </Link>
              <Link
                href={`/${locale}/products?sort=price-high${category ? `&category=${category}` : ""}${tag ? `&tag=${tag}` : ""}`}
                className={`text-sm px-3 py-1 rounded ${sort === "price-high" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
              >
                {t("products.priceHigh")}
              </Link>
            </div>
          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  slug={product.slug}
                  name={product.name}
                  nameEn={product.nameEn}
                  price={Number(product.price)}
                  isFree={product.isFree}
                  isVipFree={product.isVipFree}
                  thumbnailUrl={product.thumbnailUrl}
                  category={product.category}
                  tags={product.tags}
                  downloadCount={product.downloadCount}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              {t("common.noResults")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
