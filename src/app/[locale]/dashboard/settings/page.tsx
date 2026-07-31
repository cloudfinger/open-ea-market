"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  const t = useTranslations();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileError, setProfileError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const fetchProfile = useCallback(async () => {
    const response = await fetch("/api/user/profile");

    if (!response.ok) return;

    const data = await response.json();
    setName(data.name || "");
    setEmail(data.email || "");
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchProfile();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchProfile]);

  const handleProfileUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setProfileLoading(true);

    try {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (response.ok) {
        setProfileSuccess(t("dashboard.profileUpdated"));
        router.refresh();
      } else {
        const data = await response.json();
        setProfileError(data.error || t("dashboard.profileUpdateFailed"));
      }
    } catch {
      setProfileError(t("common.error"));
    } finally {
      setProfileLoading(false);
    }
  };

  const handleEmailUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    setEmailError("");
    setEmailSuccess("");
    setEmailLoading(true);

    try {
      const response = await fetch("/api/user/email", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, currentPassword: emailPassword }),
      });

      if (response.ok) {
        setEmailSuccess(t("dashboard.emailUpdated"));
        setEmailPassword("");
        router.refresh();
      } else {
        const data = await response.json();
        setEmailError(data.error || t("dashboard.emailUpdateFailed"));
      }
    } catch {
      setEmailError(t("common.error"));
    } finally {
      setEmailLoading(false);
    }
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError(t("auth.passwordsDoNotMatch"));
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(t("auth.passwordMinLength"));
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await fetch("/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (response.ok) {
        setPasswordSuccess(t("dashboard.passwordChanged"));
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const data = await response.json();
        setPasswordError(data.error || t("dashboard.passwordChangeFailed"));
      }
    } catch {
      setPasswordError(t("common.error"));
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("dashboard.settings")}</h1>

      <Card>
        <form onSubmit={handleProfileUpdate}>
          <CardHeader className="space-y-2 pb-6">
            <CardTitle>{t("dashboard.profile")}</CardTitle>
            <CardDescription>{t("dashboard.profileDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pb-8">
            {profileError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-500 dark:bg-red-950 dark:text-red-400">
                {profileError}
              </div>
            )}
            {profileSuccess && (
              <div className="rounded-md bg-green-50 p-3 text-sm text-green-600 dark:bg-green-950 dark:text-green-400">
                {profileSuccess}
              </div>
            )}
            <div className="space-y-3">
              <Label htmlFor="name">{t("auth.name")}</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t("auth.name")}
              />
            </div>
          </CardContent>
          <CardFooter className="pt-6">
            <Button type="submit" disabled={profileLoading}>
              {profileLoading ? t("common.loading") : t("common.save")}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form onSubmit={handleEmailUpdate}>
          <CardHeader className="space-y-2 pb-6">
            <CardTitle>{t("dashboard.changeEmail")}</CardTitle>
            <CardDescription>{t("dashboard.changeEmailDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pb-8">
            {emailError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-500 dark:bg-red-950 dark:text-red-400">
                {emailError}
              </div>
            )}
            {emailSuccess && (
              <div className="rounded-md bg-green-50 p-3 text-sm text-green-600 dark:bg-green-950 dark:text-green-400">
                {emailSuccess}
              </div>
            )}
            <div className="space-y-3">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                required
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="emailPassword">{t("auth.currentPassword")}</Label>
              <Input
                id="emailPassword"
                type="password"
                value={emailPassword}
                onChange={(event) => setEmailPassword(event.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="pt-6">
            <Button type="submit" disabled={emailLoading}>
              {emailLoading ? t("common.loading") : t("common.save")}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form onSubmit={handlePasswordChange}>
          <CardHeader className="space-y-2 pb-6">
            <CardTitle>{t("dashboard.changePassword")}</CardTitle>
            <CardDescription>{t("dashboard.changePasswordDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pb-8">
            {passwordError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-500 dark:bg-red-950 dark:text-red-400">
                {passwordError}
              </div>
            )}
            {passwordSuccess && (
              <div className="rounded-md bg-green-50 p-3 text-sm text-green-600 dark:bg-green-950 dark:text-green-400">
                {passwordSuccess}
              </div>
            )}
            <div className="space-y-3">
              <Label htmlFor="currentPassword">{t("auth.currentPassword")}</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="newPassword">{t("auth.newPassword")}</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="confirmPassword">{t("auth.confirmNewPassword")}</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="pt-6">
            <Button type="submit" disabled={passwordLoading}>
              {passwordLoading ? t("common.loading") : t("common.save")}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
