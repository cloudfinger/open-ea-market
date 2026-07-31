"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale: string) => {
    const pathWithoutLocale = pathname.replace(/^\/(zh|en)(?=\/|$)/, "") || "/";
    router.push(`/${newLocale}${pathWithoutLocale}`);
  };

  return (
    <div className="flex items-center border rounded-md">
      <Button
        variant={locale === "zh" ? "default" : "ghost"}
        size="sm"
        className="rounded-r-none"
        onClick={() => switchLocale("zh")}
      >
        简
      </Button>
      <Button
        variant={locale === "en" ? "default" : "ghost"}
        size="sm"
        className="rounded-l-none"
        onClick={() => switchLocale("en")}
      >
        EN
      </Button>
    </div>
  );
}
