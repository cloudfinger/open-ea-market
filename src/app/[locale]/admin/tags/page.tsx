import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { TagsManagement } from "@/components/admin/tags-management";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const t = await getTranslations();

  const tags = await db.tag.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.tags")}</h1>

      <TagsManagement tags={tags} />
    </div>
  );
}
