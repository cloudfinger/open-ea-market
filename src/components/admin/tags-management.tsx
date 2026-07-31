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
import { TagDeleteButton } from "@/components/admin/tag-delete-button";
import { TagForm, type TagFormTag } from "@/components/admin/tag-form";

interface TagsManagementProps {
  tags: Array<
    TagFormTag & {
      _count: {
        products: number;
      };
    }
  >;
}

export function TagsManagement({ tags }: TagsManagementProps) {
  const t = useTranslations();
  const [tagRows, setTagRows] = useState(tags);
  const [editingTag, setEditingTag] = useState<TagFormTag | null>(null);

  const sortTags = (items: typeof tagRows) =>
    [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  const upsertTag = (tag: TagFormTag) => {
    setTagRows((currentRows) => {
      const existingTag = currentRows.find((row) => row.id === tag.id);
      const nextTag = {
        ...tag,
        _count: existingTag?._count ?? { products: 0 },
      };

      if (!existingTag) {
        return sortTags([...currentRows, nextTag]);
      }

      return sortTags(
        currentRows.map((row) =>
          row.id === tag.id
            ? {
                ...row,
                ...tag,
              }
            : row
        )
      );
    });
  };

  return (
    <div className="space-y-6">
      <TagForm
        key={editingTag?.id ?? "new-tag"}
        tag={editingTag}
        onClose={() => setEditingTag(null)}
        onSaved={upsertTag}
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.tagName")}</TableHead>
                <TableHead>{t("admin.slug")}</TableHead>
                <TableHead>{t("admin.color")}</TableHead>
                <TableHead>{t("admin.sortOrder")}</TableHead>
                <TableHead>{t("admin.productCount")}</TableHead>
                <TableHead>{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tagRows.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{tag.name}</p>
                      {tag.nameEn && (
                        <p className="text-sm text-muted-foreground">{tag.nameEn}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{tag.slug}</TableCell>
                  <TableCell>
                    {tag.color && (
                      <div className="flex items-center gap-2">
                        <div
                          className="h-6 w-6 rounded"
                          style={{ backgroundColor: tag.color }}
                        />
                        <span className="text-sm">{tag.color}</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>{tag.sortOrder}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{tag._count.products}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        type="button"
                        variant="outline"
                        onClick={() => setEditingTag(tag)}
                      >
                        {t("common.edit")}
                      </Button>
                      <TagDeleteButton tagId={tag.id} />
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
