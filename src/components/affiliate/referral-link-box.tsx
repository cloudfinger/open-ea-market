"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Copy, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ReferralLinkBoxProps {
  referralUrl: string;
}

export function ReferralLinkBox({ referralUrl }: ReferralLinkBoxProps) {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);

  const copyReferralUrl = async () => {
    await navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Input readOnly value={referralUrl} className="font-mono text-sm" />
      <Button type="button" onClick={copyReferralUrl} className="sm:w-28">
        {copied ? <Check /> : <Copy />}
        {copied ? t("common.success") : t("common.copy")}
      </Button>
    </div>
  );
}
