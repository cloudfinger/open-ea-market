"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserForm } from "@/components/admin/user-form";
import { UserDeleteButton } from "@/components/admin/user-delete-button";
import { formatDate } from "@/lib/utils";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  vipExpiresAt: string | null;
  affiliateCode: string | null;
  createdAt: string;
  referralReceived: {
    code: string;
    referrer: {
      id: string;
      email: string;
      name: string;
      affiliateCode: string | null;
    };
  } | null;
  _count: {
    orders: number;
    downloads: number;
  };
}

export default function AdminUsersPage() {
  const t = useTranslations();
  const searchParams = useSearchParams();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [appliedSearch, setAppliedSearch] = useState(searchParams.get("search") || "");
  const [roleFilter, setRoleFilter] = useState(searchParams.get("role") || "all");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (appliedSearch) params.set("search", appliedSearch);
      if (roleFilter && roleFilter !== "all") params.set("role", roleFilter);

      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, pagination.limit, pagination.page, roleFilter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchUsers();
  }, [fetchUsers]);

  const handleSearch = () => {
    setPagination({ ...pagination, page: 1 });
    setAppliedSearch(search);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingUser(null);
    fetchUsers();
  };

  const roleColors: Record<string, string> = {
    ADMIN: "bg-red-500",
    STAFF: "bg-blue-500",
    VIP: "bg-yellow-500",
    NORMAL: "bg-gray-500",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t("admin.users")}</h1>
        <Button onClick={() => { setEditingUser(null); setShowForm(true); }}>
          {t("admin.addUser")}
        </Button>
      </div>

      {/* User Form Modal */}
      {showForm && (
        <UserForm user={editingUser || undefined} onClose={handleCloseForm} />
      )}

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <Input
          placeholder={t("admin.searchUsers")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="max-w-sm"
        />
        <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value || "all")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("admin.allRoles")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("admin.allRoles")}</SelectItem>
            <SelectItem value="NORMAL">{t("admin.roleNormal")}</SelectItem>
            <SelectItem value="VIP">{t("admin.roleVip")}</SelectItem>
            <SelectItem value="STAFF">{t("admin.roleStaff")}</SelectItem>
            <SelectItem value="ADMIN">{t("admin.roleAdmin")}</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleSearch} variant="secondary">
          {t("common.search")}
        </Button>
      </div>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("auth.email")}</TableHead>
                <TableHead>{t("auth.name")}</TableHead>
                <TableHead>{t("admin.role")}</TableHead>
                <TableHead>{t("admin.referrer")}</TableHead>
                <TableHead>{t("dashboard.vipExpires")}</TableHead>
                <TableHead>{t("admin.orders")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    {t("common.loading")}
                  </TableCell>
                </TableRow>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>
                      <Badge className={roleColors[user.role]}>
                        {t(`admin.roles.${user.role.toLowerCase()}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.referralReceived ? (
                        <div className="space-y-1">
                          <p className="font-medium">{user.referralReceived.referrer.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.referralReceived.referrer.email}
                          </p>
                          <Badge variant="outline" className="font-mono">
                            {user.referralReceived.code}
                          </Badge>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.vipExpiresAt ? formatDate(user.vipExpiresAt) : "-"}
                    </TableCell>
                    <TableCell>{user._count.orders}</TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(user)}
                        >
                          {t("admin.edit")}
                        </Button>
                        <UserDeleteButton userId={user.id} userName={user.name} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {t("common.noResults")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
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
            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
          >
            {t("common.next")}
          </Button>
        </div>
      )}
    </div>
  );
}
