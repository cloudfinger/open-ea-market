import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import { ProductDeleteButton } from "@/components/admin/product-delete-button";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const t = await getTranslations();
  const locale = await getLocale();

  const products = await db.product.findMany({
    include: { category: true, tags: { include: { tag: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t("admin.products")}</h1>
        <Link href={`/${locale}/admin/products/new`}>
          <Button>{t("admin.addProduct")}</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.productName")}</TableHead>
                <TableHead>{t("admin.category")}</TableHead>
                <TableHead>{t("admin.price")}</TableHead>
                <TableHead>{t("admin.status")}</TableHead>
                <TableHead>{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      {product.nameEn && (
                        <p className="text-sm text-muted-foreground">{product.nameEn}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{product.category.name}</TableCell>
                  <TableCell>
                    {product.isFree ? (
                      <Badge className="bg-green-500">{t("products.freeDownload")}</Badge>
                    ) : (
                      <div>
                        <span>{formatPrice(Number(product.price))}</span>
                        {product.isVipFree && (
                          <Badge className="ml-2 bg-yellow-500">{t("products.vipFree")}</Badge>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? "default" : "secondary"}>
                      {product.isActive ? t("admin.active") : t("admin.inactive")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Link href={`/${locale}/admin/products/${product.id}/edit`}>
                        <Button variant="outline" size="sm">
                          {t("admin.edit")}
                        </Button>
                      </Link>
                      <ProductDeleteButton productId={product.id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
