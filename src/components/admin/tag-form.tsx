"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface TagFormTag {
  id: string;
  name: string;
  nameEn: string | null;
  slug: string;
  color: string | null;
  sortOrder: number;
}

interface TagFormProps {
  tag?: TagFormTag | null;
  onClose?: () => void;
  onSaved?: (tag: TagFormTag) => void;
}

export function TagForm({ tag, onClose, onSaved }: TagFormProps) {
  const t = useTranslations();
  const router = useRouter();
  const isEditing = !!tag;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(tag?.name || "");
  const [nameEn, setNameEn] = useState(tag?.nameEn || "");
  const [slug, setSlug] = useState(tag?.slug || "");
  const [color, setColor] = useState(tag?.color || "#3B82F6");
  const [sortOrder, setSortOrder] = useState(String(tag?.sortOrder ?? 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(isEditing ? `/api/admin/tags/${tag.id}` : "/api/admin/tags", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          nameEn: nameEn || null,
          slug,
          color,
          sortOrder: Number.parseInt(sortOrder || "0", 10),
        }),
      });

      if (res.ok) {
        const savedTag = await res.json();
        onSaved?.(savedTag);
        setName("");
        setNameEn("");
        setSlug("");
        setColor("#3B82F6");
        setSortOrder("0");
        onClose?.();
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || (isEditing ? t("admin.updateTagFailed") : t("admin.createTagFailed")));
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
        <CardTitle>{isEditing ? t("admin.editTag") : t("admin.addTag")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-4 items-end flex-wrap">
          {error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md w-full">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">{t("admin.tagName")} *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nameEn">{t("admin.tagNameEn")}</Label>
            <Input
              id="nameEn"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">{t("admin.slug")} *</Label>
            <Input
              id="slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="color">{t("admin.color")}</Label>
            <div className="flex gap-2">
              <Input
                id="color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-24"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sortOrder">{t("admin.sortOrder")}</Label>
            <Input
              id="sortOrder"
              type="number"
              min={0}
              step={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-24"
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "..." : isEditing ? t("common.save") : t("common.add")}
          </Button>
          {isEditing && onClose && (
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("common.cancel")}
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
