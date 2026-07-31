import { cache } from "react";

import { db } from "@/lib/db";
import { getDefaultSiteName, getDefaultSiteNameEn } from "@/lib/env";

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
    siteName: settingsMap.site_name?.trim() || getDefaultSiteName(),
    siteNameEn: settingsMap.site_name_en?.trim() || getDefaultSiteNameEn(),
  };
});

export function getLocalizedSiteName(settings: SiteSettings, locale: string) {
  return locale === "en" ? settings.siteNameEn : settings.siteName;
}
