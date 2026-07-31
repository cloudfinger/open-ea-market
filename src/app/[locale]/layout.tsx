import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Providers } from "@/components/providers";
import { locales, type Locale } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { getDefaultSiteDescription } from "@/lib/env";
import { getLocalizedSiteName, getSiteSettings } from "@/lib/site-settings";

import "../globals.css";

export const dynamic = "force-dynamic";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getSiteSettings();
  const siteName = getLocalizedSiteName(settings, locale);
  const description = getDefaultSiteDescription(locale);

  return {
    title: siteName,
    description,
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();
  const session = await auth();
  const settings = await getSiteSettings();
  const siteName = getLocalizedSiteName(settings, locale);

  return (
    <html lang={locale} className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <Providers>
          <NextIntlClientProvider messages={messages}>
            <Header user={session?.user} siteName={siteName} />
            <main className="flex-1">{children}</main>
            <Footer siteName={siteName} />
          </NextIntlClientProvider>
        </Providers>
      </body>
    </html>
  );
}
