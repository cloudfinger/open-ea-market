import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "EA Hub | EA 策略下载平台",
  description: "EA Hub - 专业 EA 策略下载平台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
