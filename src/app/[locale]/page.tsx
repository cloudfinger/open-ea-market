import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const t = useTranslations();

  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-950">
        <div className="container px-4 md:px-6 mx-auto flex flex-col items-center gap-4 text-center">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl">
            {t("home.heroTitle")}
          </h1>
          <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
            {t("home.heroSubtitle")}
          </p>
          <div className="flex gap-4">
            <Link href="/products">
              <Button size="lg">{t("home.browseProducts")}</Button>
            </Link>
            <Link href="/vip">
              <Button size="lg" variant="outline">{t("home.becomeVip")}</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* VIP Benefits Section */}
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6 mx-auto">
          <h2 className="text-3xl font-bold tracking-tighter text-center mb-12">
            {t("home.vipBenefits")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("home.unlimitedDownloads")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{t("home.unlimitedDownloadsDesc")}</CardDescription>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t("home.expertSupport")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{t("home.expertSupportDesc")}</CardDescription>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t("home.techCommunity")}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{t("home.techCommunityDesc")}</CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
