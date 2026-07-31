"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface CategoryDeleteButtonProps {
  categoryId: string;
}

export function CategoryDeleteButton({ categoryId }: CategoryDeleteButtonProps) {
  const t = useTranslations();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(t("admin.deleteCategoryConfirm"))) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`/api/admin/categories/${categoryId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || t("admin.deleteCategoryFailed"));
      }
    } catch {
      alert(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={loading}
    >
      {loading ? "..." : t("common.delete")}
    </Button>
  );
}
