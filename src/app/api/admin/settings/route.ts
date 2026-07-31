import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ENV_SETTING_KEYS: Record<string, string | undefined> = {
  site_name: process.env.DEFAULT_SITE_NAME,
  site_name_en: process.env.DEFAULT_SITE_NAME_EN,
  wechat_qrcode_url: process.env.DEFAULT_WECHAT_QRCODE_URL,
  vip_monthly_price: process.env.VIP_MONTHLY_PRICE,
  vip_yearly_price: process.env.VIP_YEARLY_PRICE,
};

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const settings = await db.setting.findMany();
    
    // Convert to key-value object
    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);

    const envSettings = Object.fromEntries(
      Object.entries(ENV_SETTING_KEYS).filter(([, value]) => value !== undefined)
    );

    return NextResponse.json({
      ...envSettings,
      ...settingsMap,
    });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const settings = body as Record<string, string>;

    // Update each setting
    for (const [key, value] of Object.entries(settings)) {
      await db.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }

    return NextResponse.json({ message: "Settings updated" });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
