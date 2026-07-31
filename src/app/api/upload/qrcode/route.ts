import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadFile, ALLOWED_IMAGE_TYPES, getMaxImageSize } from "@/lib/upload";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check role - only ADMIN can upload QR code
    const role = session.user.role;
    if (role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    const result = await uploadFile(file, "qrcodes", ALLOWED_IMAGE_TYPES, getMaxImageSize());

    // Update setting in database
    await db.setting.upsert({
      where: { key: "wechat_qrcode_url" },
      update: { value: result.filePath },
      create: { key: "wechat_qrcode_url", value: result.filePath },
    });

    return NextResponse.json({
      filePath: result.filePath,
      fileName: result.fileName,
      url: `/api/files/${result.filePath}`,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 }
    );
  }
}
