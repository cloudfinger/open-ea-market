import { getTranslations } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { canDownload } from "@/lib/auth-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { TagBadge } from "@/components/tag-badge";
import { formatPrice } from "@/lib/utils";
import { DownloadButton } from "@/components/download-button";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { locale, id } = await params;
  const t = await getTranslations();
  const isEnglish = locale === "en";

  // Fetch product
  const product = await db.product.findFirst({
    where: {
      OR: [
        { id },
        { slug: id },
      ],
    },
    include: {
      category: true,
      tags: {
        include: { tag: true },
      },
    },
  });

  if (!product || !product.isActive) {
    notFound();
  }

  if (product.slug && id !== product.slug) {
    redirect(`/${locale}/products/${product.slug}`);
  }

  // Check user permissions
  const session = await auth();
  const userId = session?.user?.id;

  let hasAccess = false;
  let hasPurchased = false;

  if (userId) {
    hasAccess = await canDownload(userId, product.id);
    const order = await db.order.findFirst({
      where: { userId, productId: product.id, status: "COMPLETED" },
    });
    hasPurchased = !!order;
  }

  const displayName = isEnglish && product.nameEn ? product.nameEn : product.name;
  const displayDescription = isEnglish && product.descriptionEn ? product.descriptionEn : product.description;
  const displayCategory = isEnglish && product.category.nameEn ? product.category.nameEn : product.category.name;

  return (
    <div className="container py-8 px-4 md:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
          {product.thumbnailUrl ? (
            <Image
              src={`/api/files/${product.thumbnailUrl}`}
              alt={displayName}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link href={`/${locale}/products?category=${product.category.slug}`}>
                <Badge variant="outline">{displayCategory}</Badge>
              </Link>
              {product.isFree && (
                <Badge className="bg-green-500">{t("products.freeDownload")}</Badge>
              )}
              {product.isVipFree && !product.isFree && (
                <Badge className="bg-yellow-500">{t("products.vipFree")}</Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold">{displayName}</h1>
          </div>

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map(({ tag }) => (
                <Link key={tag.id} href={`/${locale}/products?tag=${tag.slug}`}>
                  <TagBadge
                    name={isEnglish && tag.nameEn ? tag.nameEn : tag.name}
                    color={tag.color}
                  />
                </Link>
              ))}
            </div>
          )}

          {/* Price */}
          <div className="text-3xl font-bold text-primary">
            {product.isFree ? t("products.freeDownload") : formatPrice(Number(product.price))}
          </div>

          {/* Download/Buy Button */}
          <div className="space-y-4">
            {hasAccess ? (
              <DownloadButton productId={product.id} />
            ) : session ? (
              <form action="/api/checkout" method="POST">
                <input type="hidden" name="productId" value={product.id} />
                <Button type="submit" size="lg" className="w-full">
                  {t("products.buyNow")} - {formatPrice(Number(product.price))}
                </Button>
              </form>
            ) : (
              <Link href={`/${locale}/auth/login?callbackUrl=/${locale}/products/${product.slug || product.id}`}>
                <Button size="lg" className="w-full">
                  {t("common.login")} {t("products.buyNow")}
                </Button>
              </Link>
            )}

            {hasPurchased && (
              <p className="text-sm text-muted-foreground text-center">
                {t("products.purchased")}
              </p>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-sm text-muted-foreground">
            <div>
              {t("common.download")}: {product.downloadCount}
            </div>
            <div>
              {t("products.price")}: {product.isFree ? t("products.freeDownload") : formatPrice(Number(product.price))}
            </div>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h2 className="text-xl font-semibold mb-4">{t("products.description")}</h2>
            <div className="prose dark:prose-invert max-w-none">
              {displayDescription.split("\n").map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
