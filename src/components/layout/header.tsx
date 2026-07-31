"use client";

import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { cn } from "@/lib/utils";

interface HeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string;
  } | null;
  siteName?: string;
}

export function Header({ user, siteName }: HeaderProps) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const hrefFor = (href: string) => `/${locale}${href === "/" ? "" : href}`;

  const navItems = [
    { href: hrefFor("/"), label: t("nav.home") },
    { href: hrefFor("/products"), label: t("nav.products") },
    { href: hrefFor("/vip"), label: t("nav.vip") },
  ];

  const isAdmin = user?.role === "ADMIN" || user?.role === "STAFF";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4 md:px-6">
        {/* Logo */}
        <Link href={hrefFor("/")} className="mr-6 flex items-center space-x-2">
          <span className="font-bold text-xl">{siteName || t("common.siteName")}</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname === item.href ? "text-foreground" : "text-foreground/60"
              )}
            >
              {item.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href={hrefFor("/admin")}
              className={cn(
                "transition-colors hover:text-foreground/80",
                pathname.startsWith(hrefFor("/admin")) ? "text-foreground" : "text-foreground/60"
              )}
            >
              {t("nav.admin")}
            </Link>
          )}
        </nav>

        {/* Right side */}
        <div className="flex items-center ml-auto space-x-4">
          <LanguageSwitcher />
          {user ? (
            <div className="flex items-center space-x-4">
              <Link href={hrefFor("/dashboard")}>
                <Button variant="ghost" size="sm">
                  {t("nav.dashboard")}
                </Button>
              </Link>
              <form action="/api/auth/signout" method="POST">
                <Button variant="ghost" size="sm" type="submit">
                  {t("common.logout")}
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href={hrefFor("/auth/login")}>
                <Button variant="ghost" size="sm">
                  {t("common.login")}
                </Button>
              </Link>
              <Link href={hrefFor("/auth/register")}>
                <Button size="sm">{t("common.register")}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
