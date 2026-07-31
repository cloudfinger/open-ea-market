import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { ALLOWED_IMAGE_TYPES, getMaxImageSize, uploadFile } from "@/lib/upload";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const result = await uploadFile(file, "cms", ALLOWED_IMAGE_TYPES, getMaxImageSize());

    return NextResponse.json({
      filePath: result.filePath,
      fileName: result.fileName,
      url: `/api/files/${result.filePath}`,
    });
  } catch (error) {
    console.error("CMS image upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}
