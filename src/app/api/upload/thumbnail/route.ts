import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadFile, ALLOWED_IMAGE_TYPES, getMaxImageSize } from "@/lib/upload";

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

    // Check role
    const role = session.user.role;
    if (role !== "ADMIN" && role !== "STAFF") {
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

    const result = await uploadFile(file, "thumbnails", ALLOWED_IMAGE_TYPES, getMaxImageSize());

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
