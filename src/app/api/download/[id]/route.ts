import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canDownload } from "@/lib/auth-guard";
import { verifyDownloadToken } from "@/lib/download-token";
import { db } from "@/lib/db";
import { downloadRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { resolveExistingUploadPath } from "@/lib/upload";
import fs from "fs/promises";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const ip = getClientIp(request);
    const rateLimitResult = downloadRateLimit.check(10, ip);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many download attempts. Please try again later." },
        { status: 429 }
      );
    }

    const { id: productId } = await params;
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify download token
    if (!token || !verifyDownloadToken(token, session.user.id, productId)) {
      return NextResponse.json(
        { error: "Invalid or expired download token" },
        { status: 403 }
      );
    }

    // Check download permission
    const hasAccess = await canDownload(session.user.id, productId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: "You don't have permission to download this product" },
        { status: 403 }
      );
    }

    // Get product info
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Record download
    const order = await db.order.findFirst({
      where: {
        userId: session.user.id,
        productId,
        status: "COMPLETED",
      },
    });

    await db.download.create({
      data: {
        userId: session.user.id,
        productId,
        orderId: order?.id,
        fileVersion: product.fileVersion,
      },
    });

    // Update download count
    await db.product.update({
      where: { id: productId },
      data: { downloadCount: { increment: 1 } },
    });

    // Read and return file
    try {
      const filePath = await resolveExistingUploadPath(product.filePath);
      const fileBuffer = await fs.readFile(filePath);

      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(product.name)}.zip"`,
          "Cache-Control": "no-cache",
        },
      });
    } catch (fileError) {
      console.error("File read error:", fileError);
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
