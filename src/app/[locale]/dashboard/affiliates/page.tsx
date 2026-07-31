import { getLocale, getTranslations } from "next-intl/server";

import { ReferralLinkBox } from "@/components/affiliate/referral-link-box";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { buildReferralUrl, generateUniqueAffiliateCode } from "@/lib/affiliates";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface AffiliateUserRow {
  id: string;
  affiliateCode: string | null;
}

interface ReferralReceivedRow {
  referrerName: string;
  referrerEmail: string;
}

interface ReferralMadeRow {
  id: string;
  createdAt: Date;
  referredName: string;
  referredEmail: string;
}

export default async function AffiliatesPage() {
  const t = await getTranslations();
  const locale = await getLocale();
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const userRows = await db.$queryRaw<AffiliateUserRow[]>`
    SELECT id, "affiliateCode"
    FROM "User"
    WHERE id = ${session.user.id}
    LIMIT 1
  `;
  const user = userRows[0];

  if (!user) {
    return null;
  }

  if (!user.affiliateCode) {
    const affiliateCode = await generateUniqueAffiliateCode(async (code) => {
      const existingUsers = await db.$queryRaw<Array<{ id: string }>>`
        SELECT id
        FROM "User"
        WHERE "affiliateCode" = ${code}
        LIMIT 1
      `;
      return existingUsers.length > 0;
    });

    await db.$executeRaw`
      UPDATE "User"
      SET "affiliateCode" = ${affiliateCode}, "updatedAt" = NOW()
      WHERE id = ${user.id}
    `;

    user.affiliateCode = affiliateCode;
  }

  const referralsMade = await db.$queryRaw<ReferralMadeRow[]>`
    SELECT
      r.id,
      r."createdAt",
      u.name AS "referredName",
      u.email AS "referredEmail"
    FROM "Referral" r
    INNER JOIN "User" u ON u.id = r."referredId"
    WHERE r."referrerId" = ${user.id}
    ORDER BY r."createdAt" DESC
  `;

  const referralReceivedRows = await db.$queryRaw<ReferralReceivedRow[]>`
    SELECT
      u.name AS "referrerName",
      u.email AS "referrerEmail"
    FROM "Referral" r
    INNER JOIN "User" u ON u.id = r."referrerId"
    WHERE r."referredId" = ${user.id}
    LIMIT 1
  `;
  const referralReceived = referralReceivedRows[0] ?? null;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const referralUrl = buildReferralUrl(appUrl, locale, user.affiliateCode);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard.affiliates")}</h1>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.myReferralCode")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold">{user.affiliateCode}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.invitedUsers")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referralsMade.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.myReferrer")}</CardTitle>
          </CardHeader>
          <CardContent>
            {referralReceived ? (
              <div>
                <p className="font-medium">{referralReceived.referrerName}</p>
                <p className="text-sm text-muted-foreground">
                  {referralReceived.referrerEmail}
                </p>
              </div>
            ) : (
              <Badge variant="outline">{t("dashboard.noReferrer")}</Badge>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.referralLink")}</CardTitle>
          <CardDescription>{t("dashboard.referralLinkDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ReferralLinkBox referralUrl={referralUrl} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.referralRecords")}</CardTitle>
          <CardDescription>{t("dashboard.referralRecordsDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("auth.email")}</TableHead>
                <TableHead>{t("auth.name")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {referralsMade.length > 0 ? (
                referralsMade.map((referral) => (
                  <TableRow key={referral.id}>
                    <TableCell>{referral.referredEmail}</TableCell>
                    <TableCell>{referral.referredName}</TableCell>
                    <TableCell>{formatDate(referral.createdAt)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                    {t("dashboard.noReferralRecords")}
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
