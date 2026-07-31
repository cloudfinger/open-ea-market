"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface CategoryFormCategory {
  id: string;
  name: string;
  nameEn: string | null;
  slug: string;
  sortOrder: number;
}

interface CategoryFormProps {
  category?: CategoryFormCategory | null;
  onClose?: () => void;
  onSaved?: (category: CategoryFormCategory) => void;
}

export function CategoryForm({ category, onClose, onSaved }: CategoryFormProps) {
  const t = useTranslations();
  const router = useRouter();
  const isEditing = !!category;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(category?.name || "");
  const [nameEn, setNameEn] = useState(category?.nameEn || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));

  const resetForm = () => {
    setName("");
    setNameEn("");
    setSlug("");
    setSortOrder("0");
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        isEditing ? `/api/admin/categories/${category.id}` : "/api/admin/categories",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            nameEn: nameEn || null,
            slug,
            sortOrder: Number.parseInt(sortOrder || "0", 10),
          }),
        }
      );

      if (response.ok) {
        const savedCategory = await response.json();
        onSaved?.(savedCategory);
        resetForm();
        onClose?.();
        router.refresh();
      } else {
        const data = await response.json();
        setError(
          data.error || (isEditing ? t("admin.updateCategoryFailed") : t("admin.createCategoryFailed"))
        );
      }
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? t("admin.editCategory") : t("admin.addCategory")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end">
          {error && (
            <div className="w-full rounded-md bg-red-50 p-3 text-sm text-red-500">
              {error}
            </div>
          )}
          <div className="flex-1 space-y-2">
            <Label htmlFor="name">{t("admin.categoryName")} *</Label>
            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div className="flex-1 space-y-2">
            <Label htmlFor="nameEn">{t("admin.categoryNameEn")}</Label>
            <Input
              id="nameEn"
              value={nameEn}
              onChange={(event) => setNameEn(event.target.value)}
            />
          </div>
          <div className="flex-1 space-y-2">
            <Label htmlFor="slug">{t("admin.slug")} *</Label>
            <Input
              id="slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2 md:w-28">
            <Label htmlFor="sortOrder">{t("admin.sortOrder")}</Label>
            <Input
              id="sortOrder"
              type="number"
              min={0}
              step={1}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "..." : isEditing ? t("common.save") : t("common.add")}
            </Button>
            {isEditing && onClose && (
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                {t("common.cancel")}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
