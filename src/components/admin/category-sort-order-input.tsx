"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategorySortOrderInputProps {
  categoryId: string;
  sortOrder: number;
  onSaved?: (sortOrder: number) => void;
}

export function CategorySortOrderInput({
  categoryId,
  sortOrder,
  onSaved,
}: CategorySortOrderInputProps) {
  const t = useTranslations();
  const router = useRouter();
  const [value, setValue] = useState(String(sortOrder));
  const [saving, setSaving] = useState(false);

  const normalizedValue = Number.parseInt(value || "0", 10);
  const hasChanged = Number.isInteger(normalizedValue) && normalizedValue !== sortOrder;

  const saveSortOrder = async () => {
    if (!Number.isInteger(normalizedValue) || normalizedValue < 0) {
      alert(t("admin.invalidSortOrder"));
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/categories/${categoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: normalizedValue }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || t("admin.updateSortOrderFailed"));
        return;
      }

      onSaved?.(normalizedValue);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        aria-label={t("admin.sortOrder")}
        className="h-9 w-24"
        min={0}
        step={1}
        type="number"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Button
        disabled={!hasChanged || saving}
        onClick={saveSortOrder}
        size="sm"
        type="button"
        variant="outline"
      >
        {saving ? "..." : t("common.save")}
      </Button>
    </div>
  );
}
