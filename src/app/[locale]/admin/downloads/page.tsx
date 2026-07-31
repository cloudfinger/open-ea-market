"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/utils";

type DownloadType = "FREE" | "VIP_FREE" | "PURCHASED";

interface DownloadRecord {
  id: string;
  fileVersion: number;
  downloadedAt: string;
  orderId: string | null;
  user: {
    id: string;
    email: string;
    name: string;
  };
  product: {
    id: string;
    name: string;
    nameEn: string | null;
    isFree: boolean;
    isVipFree: boolean;
  };
  order: {
    id: string;
    amount: number;
    currency: string;
    status: string;
  } | null;
}

const typeColors: Record<DownloadType, string> = {
  FREE: "bg-green-500",
  VIP_FREE: "bg-yellow-500",
  PURCHASED: "bg-blue-500",
};

export default function AdminDownloadsPage() {
  const t = useTranslations();
  const locale = useLocale();
  const isEnglish = locale === "en";

  const [downloads, setDownloads] = useState<DownloadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [summary, setSummary] = useState({
    totalDownloads: 0,
    freeDownloads: 0,
    vipFreeDownloads: 0,
    purchasedDownloads: 0,
  });

  const typeOptions = useMemo(
    () => [
      { value: "all", label: t("admin.allDownloadTypes") },
      { value: "FREE", label: t("admin.downloadTypes.free") },
      { value: "VIP_FREE", label: t("admin.downloadTypes.vipFree") },
      { value: "PURCHASED", label: t("admin.downloadTypes.purchased") },
    ],
    [t]
  );

  const selectedTypeLabel =
    typeOptions.find((option) => option.value === typeFilter)?.label || t("admin.allDownloadTypes");

  const fetchDownloads = useCallback(async (page = pagination.page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });
      if (submittedSearch) params.set("search", submittedSearch);
      if (typeFilter !== "all") params.set("type", typeFilter);

      const res = await fetch(`/api/admin/downloads?${params}`);
      if (res.ok) {
        const data = await res.json();
        setDownloads(data.downloads);
        setPagination(data.pagination);
        setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }, [pagination.limit, pagination.page, submittedSearch, typeFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDownloads(pagination.page);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchDownloads, pagination.page]);

  const handleSearch = () => {
    setSubmittedSearch(search.trim());
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const getDownloadType = (download: DownloadRecord): DownloadType => {
    if (download.orderId) return "PURCHASED";
    if (download.product.isVipFree && !download.product.isFree) return "VIP_FREE";
    return "FREE";
  };

  const getProductName = (download: DownloadRecord) =>
    isEnglish && download.product.nameEn ? download.product.nameEn : download.product.name;

  const getOrderDisplay = (download: DownloadRecord) => {
    if (!download.order) return "-";
    return `${download.order.id.substring(0, 8)}... / ${formatPrice(Number(download.order.amount))}`;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.downloadRecords")}</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.totalDownloads")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalDownloads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.downloadTypes.free")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.freeDownloads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.downloadTypes.vipFree")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.vipFreeDownloads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.downloadTypes.purchased")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.purchasedDownloads}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          placeholder={t("admin.searchDownloads")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="md:max-w-sm"
        />
        <Select
          value={typeFilter}
          onValueChange={(value) => {
            setTypeFilter(value || "all");
            setPagination((current) => ({ ...current, page: 1 }));
          }}
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder={t("admin.allDownloadTypes")}>{selectedTypeLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {typeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleSearch} variant="secondary">
          {t("common.search")}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("auth.email")}</TableHead>
                <TableHead>{t("dashboard.product")}</TableHead>
                <TableHead>{t("admin.downloadType")}</TableHead>
                <TableHead>{t("common.version")}</TableHead>
                <TableHead>{t("admin.orderId")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    {t("common.loading")}
                  </TableCell>
                </TableRow>
              ) : downloads.length > 0 ? (
                downloads.map((download) => {
                  const downloadType = getDownloadType(download);
                  return (
                    <TableRow key={download.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{download.user.email}</p>
                          <p className="text-sm text-muted-foreground">{download.user.name}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{getProductName(download)}</TableCell>
                      <TableCell>
                        <Badge className={typeColors[downloadType]}>
                          {t(`admin.downloadTypes.${downloadType === "VIP_FREE" ? "vipFree" : downloadType.toLowerCase()}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>v{download.fileVersion}</TableCell>
                      <TableCell className="font-mono text-xs">{getOrderDisplay(download)}</TableCell>
                      <TableCell>{formatDate(download.downloadedAt)}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    {t("common.noResults")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}
          >
            {t("common.previous")}
          </Button>
          <span className="flex items-center px-4 text-sm">
            {t("common.pageOf", {
              page: pagination.page,
              totalPages: pagination.totalPages,
            })}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}
          >
            {t("common.next")}
          </Button>
        </div>
      )}
    </div>
  );
}
