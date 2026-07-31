import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { getVipPlanPrice } from "@/lib/vip-membership";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function SubscriptionPage() {
  const t = await getTranslations();
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      subscriptions: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const subscription = user?.subscriptions[0];
  const isVip = user?.role === "VIP" && user.vipExpiresAt && user.vipExpiresAt > new Date();
  const amount = subscription ? getVipPlanPrice(subscription.plan) : null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard.subscription")}</h1>

      {isVip && subscription ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-4">
              <span>{t("dashboard.currentPlan")}</span>
              <Badge className="bg-green-500">{t("dashboard.active")}</Badge>
            </CardTitle>
            <CardDescription>
              {subscription.plan === "MONTHLY"
                ? t("dashboard.monthlyPlan")
                : t("dashboard.yearlyPlan")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">{t("dashboard.expiresAt")}</p>
                <p className="font-medium">{formatDate(subscription.currentPeriodEnd)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("admin.price")}</p>
                <p className="font-medium">{amount ? `¥${amount}` : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("common.date")}</p>
                <p className="font-medium">{formatDate(subscription.createdAt)}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-sm text-muted-foreground">{t("dashboard.manualRenewalDesc")}</p>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.noVip")}</CardTitle>
            <CardDescription>{t("vip.subtitle")}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Link href="/vip">
              <Button>{t("dashboard.becomeVip")}</Button>
            </Link>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
