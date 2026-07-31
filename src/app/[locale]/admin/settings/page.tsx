"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ContentField = "termsZh" | "termsEn" | "privacyZh" | "privacyEn";

export default function AdminSettingsPage() {
  const t = useTranslations();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Settings state
  const [siteName, setSiteName] = useState("");
  const [siteNameEn, setSiteNameEn] = useState("");
  const [vipMonthlyPrice, setVipMonthlyPrice] = useState("");
  const [vipYearlyPrice, setVipYearlyPrice] = useState("");
  const [wechatQrcodeUrl, setWechatQrcodeUrl] = useState("");
  const [qrCodeFile, setQrCodeFile] = useState<File | null>(null);
  const [termsContentZh, setTermsContentZh] = useState("");
  const [termsContentEn, setTermsContentEn] = useState("");
  const [privacyContentZh, setPrivacyContentZh] = useState("");
  const [privacyContentEn, setPrivacyContentEn] = useState("");
  const [uploadingContentField, setUploadingContentField] = useState<ContentField | null>(null);

  async function fetchSettings() {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        setSiteName(data.site_name || "");
        setSiteNameEn(data.site_name_en || "");
        setVipMonthlyPrice(data.vip_monthly_price || "");
        setVipYearlyPrice(data.vip_yearly_price || "");
        setWechatQrcodeUrl(data.wechat_qrcode_url || "");
        setTermsContentZh(data.terms_content_zh || "");
        setTermsContentEn(data.terms_content_en || "");
        setPrivacyContentZh(data.privacy_content_zh || "");
        setPrivacyContentEn(data.privacy_content_en || "");
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchSettings();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSave = async () => {
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      let qrCodePath = wechatQrcodeUrl;

      // Upload QR code if changed
      if (qrCodeFile) {
        const formData = new FormData();
        formData.append("file", qrCodeFile);
        const uploadRes = await fetch("/api/upload/qrcode", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const data = await uploadRes.json();
          qrCodePath = data.filePath;
        } else {
          const data = await uploadRes.json();
          setError(data.error || t("admin.qrUploadFailed"));
          setSaving(false);
          return;
        }
      }

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_name: siteName,
          site_name_en: siteNameEn,
          vip_monthly_price: vipMonthlyPrice,
          vip_yearly_price: vipYearlyPrice,
          wechat_qrcode_url: qrCodePath,
          terms_content_zh: termsContentZh,
          terms_content_en: termsContentEn,
          privacy_content_zh: privacyContentZh,
          privacy_content_en: privacyContentEn,
        }),
      });

      if (res.ok) {
        setSuccess(t("admin.settingsSaved"));
        setWechatQrcodeUrl(qrCodePath);
        setQrCodeFile(null);
      } else {
        const data = await res.json();
        setError(data.error || t("admin.settingsSaveFailed"));
      }
    } catch {
      setError(t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  const appendContent = (field: ContentField, text: string) => {
    const append = (value: string) => `${value.trimEnd()}\n\n${text}\n`;

    if (field === "termsZh") {
      setTermsContentZh((value) => append(value));
    } else if (field === "termsEn") {
      setTermsContentEn((value) => append(value));
    } else if (field === "privacyZh") {
      setPrivacyContentZh((value) => append(value));
    } else {
      setPrivacyContentEn((value) => append(value));
    }
  };

  const handleContentImageUpload = async (field: ContentField, file: File | undefined) => {
    if (!file) {
      return;
    }

    setError("");
    setSuccess("");
    setUploadingContentField(field);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload/cms-image", {
        method: "POST",
        body: formData,
      });
      const data = await uploadRes.json();

      if (!uploadRes.ok) {
        setError(data.error || t("admin.contentImageUploadFailed"));
        return;
      }

      appendContent(field, `![${file.name}](${data.url})`);
      setSuccess(t("admin.contentImageInserted"));
    } catch {
      setError(t("admin.contentImageUploadFailed"));
    } finally {
      setUploadingContentField(null);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12">{t("common.loading")}</div>;
  }

  const contentFields = [
    {
      id: "termsContentZh" as const,
      field: "termsZh" as ContentField,
      label: t("admin.termsContentZh"),
      value: termsContentZh,
      onChange: setTermsContentZh,
    },
    {
      id: "termsContentEn" as const,
      field: "termsEn" as ContentField,
      label: t("admin.termsContentEn"),
      value: termsContentEn,
      onChange: setTermsContentEn,
    },
    {
      id: "privacyContentZh" as const,
      field: "privacyZh" as ContentField,
      label: t("admin.privacyContentZh"),
      value: privacyContentZh,
      onChange: setPrivacyContentZh,
    },
    {
      id: "privacyContentEn" as const,
      field: "privacyEn" as ContentField,
      label: t("admin.privacyContentEn"),
      value: privacyContentEn,
      onChange: setPrivacyContentEn,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t("admin.settings")}</h1>

      {error && (
        <div className="p-4 text-sm text-red-500 bg-red-50 rounded-md dark:bg-red-950 dark:text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 text-sm text-green-600 bg-green-50 rounded-md dark:bg-green-950 dark:text-green-400">
          {success}
        </div>
      )}

      {/* Site Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.siteSettings")}</CardTitle>
          <CardDescription>{t("admin.siteSettingsDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">{t("admin.siteNameZh")}</Label>
              <Input
                id="siteName"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder={t("common.siteName")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="siteNameEn">{t("admin.siteNameEn")}</Label>
              <Input
                id="siteNameEn"
                value={siteNameEn}
                onChange={(e) => setSiteNameEn(e.target.value)}
                placeholder={t("common.siteName")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* VIP Pricing */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.vipPricing")}</CardTitle>
          <CardDescription>{t("admin.vipPricingDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vipMonthlyPrice">{t("admin.monthlyPriceCny")}</Label>
              <Input
                id="vipMonthlyPrice"
                type="number"
                value={vipMonthlyPrice}
                onChange={(e) => setVipMonthlyPrice(e.target.value)}
                min="0"
                step="1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vipYearlyPrice">{t("admin.yearlyPriceCny")}</Label>
              <Input
                id="vipYearlyPrice"
                type="number"
                value={vipYearlyPrice}
                onChange={(e) => setVipYearlyPrice(e.target.value)}
                min="0"
                step="1"
              />
            </div>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              {t("admin.yearlySavings", {
                amount: (parseInt(vipMonthlyPrice) * 12 - parseInt(vipYearlyPrice)).toLocaleString(),
              })}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Content Pages */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.contentPages")}</CardTitle>
          <CardDescription>{t("admin.contentPagesDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-muted-foreground">{t("admin.contentEditorHelp")}</p>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {contentFields.map((field) => (
              <div key={field.id} className="space-y-3">
                <Label htmlFor={field.id}>{field.label}</Label>
                <Textarea
                  id={field.id}
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  className="min-h-56 resize-y"
                />
                <div className="space-y-2">
                  <Label htmlFor={`${field.id}Image`}>{t("admin.uploadContentImage")}</Label>
                  <Input
                    id={`${field.id}Image`}
                    type="file"
                    accept="image/*"
                    disabled={uploadingContentField === field.field}
                    onChange={async (event) => {
                      await handleContentImageUpload(field.field, event.target.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    {uploadingContentField === field.field
                      ? t("admin.uploadingContentImage")
                      : t("admin.uploadContentImageDesc")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* WeChat QR Code */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.wechatQrCode")}</CardTitle>
          <CardDescription>{t("admin.wechatQrDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="qrCode">{t("admin.uploadQr")}</Label>
                <Input
                  id="qrCode"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setQrCodeFile(e.target.files?.[0] || null)}
                />
              </div>
              {wechatQrcodeUrl && (
                <div className="space-y-2">
                  <Label>{t("admin.currentQrPath")}</Label>
                  <p className="text-sm text-muted-foreground font-mono">{wechatQrcodeUrl}</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-center">
              {wechatQrcodeUrl ? (
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <Image
                    src={`/api/files/${wechatQrcodeUrl}`}
                    alt={t("admin.wechatQrCode")}
                    width={192}
                    height={192}
                    className="h-48 w-48 object-contain"
                  />
                </div>
              ) : (
                <div className="w-48 h-48 border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground">
                  {t("admin.noQrCode")}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? t("common.loading") : t("common.save")}
        </Button>
      </div>
    </div>
  );
}
