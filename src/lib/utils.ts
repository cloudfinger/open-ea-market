import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  return "unknown";
}

export function formatPrice(price: number, currency?: string): string {
  const resolvedCurrency = currency || process.env.NEXT_PUBLIC_DEFAULT_CURRENCY;

  if (!resolvedCurrency) {
    throw new Error("NEXT_PUBLIC_DEFAULT_CURRENCY is not set");
  }

  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: resolvedCurrency,
  }).format(price);
}

export function formatDate(date: Date | string, locale: string = "zh-CN"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}
