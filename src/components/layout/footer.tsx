import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";

interface FooterProps {
  siteName?: string;
}

export function Footer({ siteName }: FooterProps) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <footer className="border-t py-6 md:py-0">
      <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4 md:px-6">
        <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} {siteName || t("common.siteName")}. All rights reserved.
          </p>
        </div>
        <nav className="flex items-center space-x-4 text-sm">
          <Link href={`/${locale}/terms`} className="text-muted-foreground hover:text-foreground">
            {t("terms.title")}
          </Link>
          <Link href={`/${locale}/privacy`} className="text-muted-foreground hover:text-foreground">
            {t("privacy.title")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
