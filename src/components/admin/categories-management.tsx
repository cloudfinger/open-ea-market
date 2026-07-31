"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CategoryDeleteButton } from "@/components/admin/category-delete-button";
import {
  CategoryForm,
  type CategoryFormCategory,
} from "@/components/admin/category-form";
import { CategorySortOrderInput } from "@/components/admin/category-sort-order-input";

interface CategoriesManagementProps {
  categories: Array<
    CategoryFormCategory & {
      _count: {
        products: number;
      };
    }
  >;
}

export function CategoriesManagement({ categories }: CategoriesManagementProps) {
  const t = useTranslations();
  const [categoryRows, setCategoryRows] = useState(categories);
  const [editingCategory, setEditingCategory] = useState<CategoryFormCategory | null>(null);

  const sortCategories = (items: typeof categoryRows) =>
    [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  const upsertCategory = (category: CategoryFormCategory) => {
    setCategoryRows((currentRows) => {
      const existingCategory = currentRows.find((row) => row.id === category.id);
      const nextCategory = {
        ...category,
        _count: existingCategory?._count ?? { products: 0 },
      };

      if (!existingCategory) {
        return sortCategories([...currentRows, nextCategory]);
      }

      return sortCategories(
        currentRows.map((row) =>
          row.id === category.id
            ? {
                ...row,
                ...category,
              }
            : row
        )
      );
    });
  };

  const updateCategorySortOrder = (categoryId: string, sortOrder: number) => {
    setCategoryRows((currentRows) =>
      sortCategories(
        currentRows.map((row) =>
          row.id === categoryId
            ? {
                ...row,
                sortOrder,
              }
            : row
        )
      )
    );
  };

  return (
    <div className="space-y-6">
      <CategoryForm
        key={editingCategory?.id ?? "new-category"}
        category={editingCategory}
        onClose={() => setEditingCategory(null)}
        onSaved={upsertCategory}
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.categoryName")}</TableHead>
                <TableHead>{t("admin.slug")}</TableHead>
                <TableHead>{t("admin.sortOrder")}</TableHead>
                <TableHead>{t("admin.productCount")}</TableHead>
                <TableHead>{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categoryRows.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{category.name}</p>
                      {category.nameEn && (
                        <p className="text-sm text-muted-foreground">{category.nameEn}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{category.slug}</TableCell>
                  <TableCell>
                    <CategorySortOrderInput
                      key={`${category.id}-${category.sortOrder}`}
                      categoryId={category.id}
                      sortOrder={category.sortOrder}
                      onSaved={(sortOrder) => updateCategorySortOrder(category.id, sortOrder)}
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{category._count.products}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        type="button"
                        variant="outline"
                        onClick={() => setEditingCategory(category)}
                      >
                        {t("common.edit")}
                      </Button>
                      <CategoryDeleteButton categoryId={category.id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
