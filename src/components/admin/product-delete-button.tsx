"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface ProductDeleteButtonProps {
  productId: string;
}

export function ProductDeleteButton({ productId }: ProductDeleteButtonProps) {
  const t = useTranslations();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(t("admin.deactivateProductConfirm"))) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.refresh();
      } else {
        alert(t("admin.deleteProductFailed"));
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
