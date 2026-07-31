"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface DownloadButtonProps {
  productId: string;
}

export function DownloadButton({ productId }: DownloadButtonProps) {
  const t = useTranslations();
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    setIsDownloading(true);
    setError("");

    try {
      // 1. Get download token
      const tokenResponse = await fetch("/api/download-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (!tokenResponse.ok) {
        const data = await tokenResponse.json();
        throw new Error(data.error || "Failed to get download token");
      }

      const { token } = await tokenResponse.json();

      // 2. Download file using token
      const downloadUrl = `/api/download/${productId}?token=${token}`;

      // Trigger download
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      setError(err.message || "Download failed");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div>
      <Button
        onClick={handleDownload}
        disabled={isDownloading}
        size="lg"
        className="w-full"
      >
        {isDownloading ? t("common.loading") : t("products.downloadNow")}
      </Button>
      {error && (
        <p className="text-sm text-red-500 mt-2">{error}</p>
      )}
    </div>
  );
}
