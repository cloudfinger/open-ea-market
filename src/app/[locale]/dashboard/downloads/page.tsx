import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { DownloadButton } from "@/components/download-button";

export const dynamic = "force-dynamic";

export default async function DownloadsPage() {
  const t = await getTranslations();
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const downloads = await db.download.findMany({
    where: { userId: session.user.id },
    include: { product: true },
    orderBy: { downloadedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard.myDownloads")}</h1>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("dashboard.product")}</TableHead>
                <TableHead>{t("common.version")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {downloads.length > 0 ? (
                downloads.map((download) => (
                  <TableRow key={download.id}>
                    <TableCell className="font-medium">{download.product.name}</TableCell>
                    <TableCell>v{download.fileVersion}</TableCell>
                    <TableCell>{formatDate(download.downloadedAt)}</TableCell>
                    <TableCell>
                      <DownloadButton productId={download.productId} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    {t("common.noResults")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
