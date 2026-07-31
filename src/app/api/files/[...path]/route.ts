import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { resolveExistingUploadPath } from "@/lib/upload";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathParts } = await params;
    const filePath = pathParts.join("/");
    let fullPath: string;

    try {
      fullPath = await resolveExistingUploadPath(filePath);
    } catch (error) {
      const message = error instanceof Error ? error.message : "File not found";
      return NextResponse.json(
        { error: message },
        { status: message === "Invalid path" ? 400 : 404 }
      );
    }

    // Read and return file
    const fileBuffer = await fs.readFile(fullPath);
    const ext = path.extname(filePath).toLowerCase();

    // Determine content type
    const contentTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".gif": "image/gif",
      ".zip": "application/zip",
    };

    const contentType = contentTypes[ext] || "application/octet-stream";

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000",
      },
    });
  } catch (error) {
    console.error("File serving error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
