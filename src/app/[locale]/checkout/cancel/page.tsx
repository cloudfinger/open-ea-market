import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function CheckoutCancelPage() {
  const t = useTranslations();

  return (
    <div className="flex flex-1 items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="orange"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            {t("checkout.cancelTitle")}
          </CardTitle>
          <CardDescription className="text-center">
            {t("checkout.cancelDesc")}
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/products" className="w-full">
            <Button variant="outline" className="w-full">{t("checkout.backToProducts")}</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
