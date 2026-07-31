"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Category {
  id: string;
  name: string;
  nameEn: string | null;
}

interface Tag {
  id: string;
  name: string;
  nameEn: string | null;
  color: string | null;
}

interface ProductFormProps {
  categories: Category[];
  tags: Tag[];
  product?: {
    id: string;
    name: string;
    nameEn: string | null;
    description: string;
    descriptionEn: string | null;
    price: number;
    isFree: boolean;
    isVipFree: boolean;
    categoryId: string;
    tags: { tagId: string }[];
    thumbnailUrl: string | null;
    filePath: string;
    isActive: boolean;
  };
}

export function ProductForm({ categories, tags, product }: ProductFormProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isEnglish = locale === "en";
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(product?.name || "");
  const [nameEn, setNameEn] = useState(product?.nameEn || "");
  const [description, setDescription] = useState(product?.description || "");
  const [descriptionEn, setDescriptionEn] = useState(product?.descriptionEn || "");
  const [price, setPrice] = useState(product?.price?.toString() || "0");
  const [isFree, setIsFree] = useState(product?.isFree || false);
  const [isVipFree, setIsVipFree] = useState(product?.isVipFree || false);
  const [categoryId, setCategoryId] = useState(product?.categoryId || "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    product?.tags?.map((t) => t.tagId) || []
  );
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [productFile, setProductFile] = useState<File | null>(null);

  const categoryLabel = (category: Category) =>
    isEnglish && category.nameEn ? category.nameEn : category.name;

  const tagLabel = (tag: Tag) => (isEnglish && tag.nameEn ? tag.nameEn : tag.name);
  const selectedCategory = categories.find((category) => category.id === categoryId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let thumbnailUrl = product?.thumbnailUrl || "";
      let filePath = product?.filePath || "";

      // Upload thumbnail if changed
      if (thumbnailFile) {
        const formData = new FormData();
        formData.append("file", thumbnailFile);
        const uploadRes = await fetch("/api/upload/thumbnail", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const data = await uploadRes.json();
          thumbnailUrl = data.filePath;
        }
      }

      // Upload product file if changed
      if (productFile) {
        const formData = new FormData();
        formData.append("file", productFile);
        const uploadRes = await fetch("/api/upload/product", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const data = await uploadRes.json();
          filePath = data.filePath;
        }
      }

      // Create or update product
      const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products";
      const method = product ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          nameEn: nameEn || null,
          description,
          descriptionEn: descriptionEn || null,
          price: parseFloat(price),
          isFree,
          isVipFree: isFree ? false : isVipFree,
          categoryId,
          tagIds: selectedTags,
          thumbnailUrl: thumbnailUrl || null,
          filePath,
          isActive,
        }),
      });

      if (res.ok) {
        router.push(`/${locale}/admin/products`);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || t("admin.saveProductFailed"));
      }
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md dark:bg-red-950 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.basicInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("admin.productName")} *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameEn">{t("admin.productNameEn")}</Label>
              <Input
                id="nameEn"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">{t("admin.description")} *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="descriptionEn">{t("admin.descriptionEn")}</Label>
            <Textarea
              id="descriptionEn"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.pricing")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">{t("admin.price")} (¥)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={isFree}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Switch
                  id="isFree"
                  checked={isFree}
                  onCheckedChange={setIsFree}
                />
                <Label htmlFor="isFree">{t("admin.isFree")}</Label>
              </div>
              <p className="text-sm text-muted-foreground">{t("admin.isFreeDesc")}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Switch
                  id="isVipFree"
                  checked={isVipFree}
                  onCheckedChange={setIsVipFree}
                  disabled={isFree}
                />
                <Label htmlFor="isVipFree">{t("admin.isVipFree")}</Label>
              </div>
              <p className="text-sm text-muted-foreground">{t("admin.isVipFreeDesc")}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category & Tags */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.categoryTags")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t("admin.category")} *</Label>
            <Select value={categoryId} onValueChange={(value) => setCategoryId(value || "")}>
              <SelectTrigger>
                <SelectValue placeholder={t("admin.selectCategory")}>
                  {selectedCategory ? categoryLabel(selectedCategory) : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {categoryLabel(cat)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t("admin.tags")}</Label>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Button
                  key={tag.id}
                  type="button"
                  variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedTags((prev) =>
                      prev.includes(tag.id)
                        ? prev.filter((id) => id !== tag.id)
                        : [...prev, tag.id]
                    );
                  }}
                  style={
                    selectedTags.includes(tag.id) && tag.color
                      ? { backgroundColor: tag.color }
                      : undefined
                  }
                >
                  {tagLabel(tag)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.files")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="thumbnail">{t("admin.thumbnail")}</Label>
              <Input
                id="thumbnail"
                type="file"
                accept="image/*"
                onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
              />
              {product?.thumbnailUrl && (
                <p className="text-sm text-muted-foreground">{t("admin.currentFile")}: {product.thumbnailUrl}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="productFile">{t("admin.productFile")} (.zip)</Label>
              <Input
                id="productFile"
                type="file"
                accept=".zip"
                onChange={(e) => setProductFile(e.target.files?.[0] || null)}
              />
              {product?.filePath && (
                <p className="text-sm text-muted-foreground">{t("admin.currentFile")}: {product.filePath}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.status")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
            <Label htmlFor="isActive">{t("admin.active")}</Label>
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading ? t("common.loading") : t("common.save")}
        </Button>
        <Link href={`/${locale}/admin/products`}>
          <Button type="button" variant="outline">
            {t("common.cancel")}
          </Button>
        </Link>
      </div>
    </form>
  );
}
