"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

type VipPlan = "MONTHLY" | "YEARLY";

const VIP_PLAN_DAYS: Record<VipPlan, string | undefined> = {
  MONTHLY: process.env.NEXT_PUBLIC_VIP_MONTHLY_DAYS,
  YEARLY: process.env.NEXT_PUBLIC_VIP_YEARLY_DAYS,
};

interface VipRecord {
  id: string;
  plan: VipPlan;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  createdAt: string;
  stripeSubscriptionId: string;
}

interface VipUser {
  id: string;
  email: string;
  name: string;
  role: string;
  vipExpiresAt: string | null;
  createdAt: string;
  subscriptions: VipRecord[];
}

export default function AdminVipPage() {
  const t = useTranslations();
  const [users, setUsers] = useState<VipUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [summary, setSummary] = useState({
    activeVipUsers: 0,
    expiredVipUsers: 0,
    manualVipRecords: 0,
  });

  const statusOptions = useMemo(
    () => [
      { value: "all", label: t("admin.vipStatusOptions.all") },
      { value: "active", label: t("admin.vipStatusOptions.active") },
      { value: "expired", label: t("admin.vipStatusOptions.expired") },
      { value: "normal", label: t("admin.vipStatusOptions.normal") },
    ],
    [t]
  );

  const selectedStatusLabel =
    statusOptions.find((option) => option.value === statusFilter)?.label ||
    t("admin.vipStatusOptions.all");

  const fetchVipUsers = useCallback(async (page = pagination.page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
      });
      if (submittedSearch) params.set("search", submittedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/vip?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setPagination(data.pagination);
        setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }, [pagination.page, submittedSearch, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchVipUsers(pagination.page);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchVipUsers, pagination.page]);

  const handleSearch = () => {
    setSubmittedSearch(search.trim());
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const extendVip = async (user: VipUser, plan: VipPlan) => {
    const confirmed = window.confirm(
      t("admin.extendVipConfirm", {
        email: user.email,
        days: getVipPlanDays(plan),
      })
    );

    if (!confirmed) return;

    const userId = user.id;
    setUpdatingUserId(userId);
    try {
      const res = await fetch("/api/admin/vip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, plan }),
      });

      if (!res.ok) {
        alert(t("admin.extendVipFailed"));
        return;
      }

      await fetchVipUsers(pagination.page);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const getVipStatus = (user: VipUser) => {
    if (!user.vipExpiresAt) return "normal";
    return new Date(user.vipExpiresAt) > new Date() ? "active" : "expired";
  };

  const getLatestRecord = (user: VipUser) => user.subscriptions[0];

  const statusColors: Record<string, string> = {
    active: "bg-green-500",
    expired: "bg-yellow-500",
    normal: "bg-gray-500",
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.vipMembers")}</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.activeVipUsers")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.activeVipUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.expiredVipUsers")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.expiredVipUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{t("admin.manualVipRecords")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.manualVipRecords}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          placeholder={t("admin.searchVipMembers")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="md:max-w-sm"
        />
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value || "all");
            setPagination((current) => ({ ...current, page: 1 }));
          }}
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder={t("admin.vipStatusOptions.all")}>
              {selectedStatusLabel}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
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
                <TableHead>{t("admin.vipStatus")}</TableHead>
                <TableHead>{t("dashboard.vipExpires")}</TableHead>
                <TableHead>{t("dashboard.currentPlan")}</TableHead>
                <TableHead>{t("admin.latestVipRecord")}</TableHead>
                <TableHead>{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    {t("common.loading")}
                  </TableCell>
                </TableRow>
              ) : users.length > 0 ? (
                users.map((user) => {
                  const status = getVipStatus(user);
                  const latestRecord = getLatestRecord(user);
                  const isUpdating = updatingUserId === user.id;

                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{user.email}</p>
                          <p className="text-sm text-muted-foreground">{user.name}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[status]}>
                          {t(`admin.vipStatusOptions.${status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.vipExpiresAt ? formatDate(user.vipExpiresAt) : "-"}</TableCell>
                      <TableCell>
                        {latestRecord
                          ? latestRecord.plan === "MONTHLY"
                            ? t("dashboard.monthlyPlan")
                            : t("dashboard.yearlyPlan")
                          : "-"}
                      </TableCell>
                      <TableCell>
                        {latestRecord ? (
                          <div>
                            <p>{formatDate(latestRecord.currentPeriodEnd)}</p>
                            <p className="text-xs text-muted-foreground">
                              {latestRecord.stripeSubscriptionId.startsWith("manual_")
                                ? t("admin.manualExtension")
                                : t("admin.stripePayment")}
                            </p>
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isUpdating}
                            onClick={() => extendVip(user, "MONTHLY")}
                          >
                            {t("admin.extendMonthly")}
                          </Button>
                          <Button
                            size="sm"
                            disabled={isUpdating}
                            onClick={() => extendVip(user, "YEARLY")}
                          >
                            {t("admin.extendYearly")}
                          </Button>
                        </div>
                      </TableCell>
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

function getVipPlanDays(plan: VipPlan) {
  const value = VIP_PLAN_DAYS[plan];
  const parsed = Number(value);

  if (!value || !Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`NEXT_PUBLIC_VIP_${plan}_DAYS must be a positive number`);
  }

  return parsed;
}
