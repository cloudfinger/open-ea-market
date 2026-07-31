import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import {
  CheckIcon,
  CrownIcon,
  DownloadIcon,
  HeadphonesIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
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
import { formatPrice } from "@/lib/utils";
import { getVipPlanPrice } from "@/lib/vip-membership";

export const dynamic = "force-dynamic";

export default async function VipPage() {
  const t = await getTranslations();
  const locale = await getLocale();
  const session = await auth();

  const qrCodeSetting = await db.setting.findUnique({
    where: { key: "wechat_qrcode_url" },
  });

  const isVip = session?.user?.role === "VIP";
  const loginHref = `/${locale}/auth/login?callbackUrl=/${locale}/vip`;
  const monthlyPrice = getVipPlanPrice("MONTHLY");
  const yearlyPrice = getVipPlanPrice("YEARLY");
  const yearlySavings = monthlyPrice * 12 - yearlyPrice;

  const benefits = [
    {
      title: t("vip.benefits.unlimited"),
      description: t("home.unlimitedDownloadsDesc"),
      Icon: DownloadIcon,
      iconClassName: "bg-sky-50 text-sky-700 ring-sky-100",
    },
    {
      title: t("vip.benefits.expert"),
      description: t("home.expertSupportDesc"),
      Icon: HeadphonesIcon,
      iconClassName: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    },
    {
      title: t("vip.benefits.community"),
      description: t("home.techCommunityDesc"),
      Icon: UsersIcon,
      iconClassName: "bg-amber-50 text-amber-700 ring-amber-100",
    },
  ];

  const planFeatures = benefits.map((benefit) => benefit.title);
  const plans = [
    {
      id: "MONTHLY",
      title: t("vip.monthly"),
      price: formatPrice(monthlyPrice),
      interval: t("vip.perMonth"),
      badge: null,
      featured: false,
    },
    {
      id: "YEARLY",
      title: t("vip.yearly"),
      price: formatPrice(yearlyPrice),
      interval: t("vip.perYear"),
      badge: `${t("vip.save")} ${formatPrice(yearlySavings)}`,
      featured: true,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6 md:py-14">
      <section className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
        <Badge variant="secondary" className="mb-4 h-7 px-3 text-sm">
          <SparklesIcon aria-hidden className="size-4" />
          VIP
        </Badge>
        <h1 className="text-3xl font-bold tracking-normal text-balance md:text-5xl">
          {t("vip.title")}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          {t("vip.subtitle")}
        </p>
      </section>

      <section className="mb-10 grid grid-cols-1 items-stretch gap-4 md:mb-12 md:grid-cols-3 md:gap-6">
        {benefits.map(({ title, description, Icon, iconClassName }) => (
          <Card key={title} className="h-full">
            <CardHeader className="gap-3">
              <div
                className={`flex size-11 items-center justify-center rounded-lg ring-1 ${iconClassName}`}
              >
                <Icon aria-hidden className="size-5" />
              </div>
              <CardTitle className="text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent className="grow">
              <CardDescription className="leading-6">{description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mx-auto mb-10 grid max-w-5xl grid-cols-1 items-stretch gap-5 md:mb-12 md:grid-cols-2 md:gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={
              plan.featured
                ? "relative h-full ring-2 ring-primary/60"
                : "relative h-full"
            }
          >
            {plan.badge && (
              <Badge className="absolute right-4 top-4 h-6 px-3">{plan.badge}</Badge>
            )}

            <CardHeader className="min-h-36 justify-between gap-4 pr-28">
              <div className="flex items-center gap-2">
                {plan.featured && <CrownIcon aria-hidden className="size-5 text-primary" />}
                <CardTitle className="text-2xl">{plan.title}</CardTitle>
              </div>
              <CardDescription>
                <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                  <span className="text-5xl font-bold leading-none text-foreground">
                    {plan.price}
                  </span>
                  <span className="pb-1 text-base text-muted-foreground">{plan.interval}</span>
                </div>
              </CardDescription>
            </CardHeader>

            <CardContent className="grow">
              <ul className="grid gap-3">
                {planFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 leading-6">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                      <CheckIcon aria-hidden className="size-3.5" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter className="mt-auto">
              {session ? (
                isVip ? (
                  <Badge className="h-9 w-full justify-center text-sm">
                    {t("dashboard.active")}
                  </Badge>
                ) : (
                  <form action="/api/subscription" method="POST" className="w-full">
                    <input type="hidden" name="plan" value={plan.id} />
                    <Button type="submit" className="h-10 w-full">
                      {t("vip.subscribe")}
                    </Button>
                  </form>
                )
              ) : (
                <Link href={loginHref} className="w-full">
                  <Button className="h-10 w-full">
                    {t("common.login")} {t("vip.subscribe")}
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        ))}
      </section>

      {qrCodeSetting?.value && (
        <section className="mx-auto max-w-md text-center">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t("vip.joinWechat")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mx-auto inline-flex rounded-lg bg-white p-3 shadow-sm ring-1 ring-foreground/10">
                <Image
                  src={`/api/files/${qrCodeSetting.value}`}
                  alt="WeChat QR Code"
                  width={208}
                  height={208}
                  className="rounded"
                />
              </div>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
