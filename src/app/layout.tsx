import type { Metadata } from "next";

import "./globals.css";

const defaultSiteName = process.env.NEXT_PUBLIC_DEFAULT_SITE_NAME;
const defaultSiteDescription = process.env.NEXT_PUBLIC_DEFAULT_SITE_DESCRIPTION;

export const metadata: Metadata = {
  title: defaultSiteName,
  description: defaultSiteDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
