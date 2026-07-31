import { cache } from "react";

import { db } from "@/lib/db";

const FALLBACK_SITE_NAME = "EA Hub";

export type SiteSettings = {
  siteName: string;
  siteNameEn: string;
};

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const settings = await db.setting.findMany({
    where: {
      key: {
        in: ["site_name", "site_name_en"],
      },
    },
    select: {
      key: true,
      value: true,
    },
  });

  const settingsMap = settings.reduce<Record<string, string>>((acc, setting) => {
    acc[setting.key] = setting.value;
    return acc;
  }, {});

  return {
    siteName: settingsMap.site_name?.trim() || FALLBACK_SITE_NAME,
    siteNameEn: settingsMap.site_name_en?.trim() || FALLBACK_SITE_NAME,
  };
});

export function getLocalizedSiteName(settings: SiteSettings, locale: string) {
  return locale === "en" ? settings.siteNameEn : settings.siteName;
}
