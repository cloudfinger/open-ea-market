"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TagBadge } from "@/components/tag-badge";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  id: string;
  slug?: string | null;
  name: string;
  nameEn?: string | null;
  price: number;
  isFree: boolean;
  isVipFree: boolean;
  thumbnailUrl?: string | null;
  category: { name: string; nameEn?: string | null };
  tags?: { tag: { name: string; nameEn?: string | null; color?: string | null } }[];
  downloadCount: number;
}

export function ProductCard({
  id,
  slug,
  name,
  nameEn,
  price,
  isFree,
  isVipFree,
  thumbnailUrl,
  category,
  tags,
  downloadCount,
}: ProductCardProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isEnglish = locale === "en";

  const displayName = isEnglish && nameEn ? nameEn : name;
  const displayCategory = isEnglish && category.nameEn ? category.nameEn : category.name;
  const productHref = `/${locale}/products/${slug || id}`;

  return (
    <Link href={productHref} className="block h-full">
      <Card className="flex h-full cursor-pointer flex-col gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {thumbnailUrl ? (
            <Image
              src={`/api/files/${thumbnailUrl}`}
              alt={displayName}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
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
          {isFree && (
            <Badge className="absolute left-2 top-1.5 bg-green-500 shadow-sm">
              {t("products.freeDownload")}
            </Badge>
          )}
          {isVipFree && !isFree && (
            <Badge className="absolute left-2 top-1.5 bg-yellow-500 shadow-sm">
              {t("products.vipFree")}
            </Badge>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs">
              {displayCategory}
            </Badge>
          </div>
          <h3 className="mb-2 min-h-[2.75rem] line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
            {displayName}
          </h3>
          <div className="mb-2 flex min-h-6 flex-wrap gap-1">
            {tags?.slice(0, 3).map(({ tag }) => (
              <TagBadge
                key={tag.name}
                name={isEnglish && tag.nameEn ? tag.nameEn : tag.name}
                color={tag.color}
              />
            ))}
          </div>
          <div className="mt-auto text-sm text-muted-foreground">
            {t("common.download")}: {downloadCount}
          </div>
        </CardContent>
        <CardFooter className="mt-auto border-t bg-muted/30 p-3 sm:p-4">
          <div className="text-lg font-bold leading-none text-primary sm:text-xl">
            {isFree ? t("products.freeDownload") : formatPrice(Number(price))}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
