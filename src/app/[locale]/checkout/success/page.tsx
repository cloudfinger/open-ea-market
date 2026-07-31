import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function CheckoutSuccessPage() {
  const t = useTranslations();

  return (
    <div className="flex flex-1 items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="green"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            {t("checkout.successTitle")}
          </CardTitle>
          <CardDescription className="text-center">
            {t("checkout.successDesc")}
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-col space-y-2">
          <Link href="/dashboard/downloads" className="w-full">
            <Button className="w-full">{t("checkout.goDownload")}</Button>
          </Link>
          <Link href="/dashboard/orders" className="w-full">
            <Button variant="outline" className="w-full">{t("checkout.viewOrders")}</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
