import { getLocale, getTranslations } from "next-intl/server";

import { ContentRenderer } from "@/components/cms/content-renderer";
import { db } from "@/lib/db";

export default async function PrivacyPage() {
  const t = await getTranslations();
  const locale = await getLocale();
  const contentLocale = locale === "zh" ? "zh" : "en";
  const setting = await db.setting.findUnique({
    where: { key: `privacy_content_${contentLocale}` },
  });
  const content = setting?.value ?? t("privacy.content");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">{t("privacy.title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("privacy.lastUpdated")}: 2026-05-29
          </p>
        </div>
        <div className="prose prose-neutral max-w-none dark:prose-invert">
          <ContentRenderer content={content} />
        </div>
      </div>
    </div>
  );
}
