import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canDownload } from "@/lib/auth-guard";
import { generateDownloadToken } from "@/lib/download-token";
import { downloadRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";

export async function POST(request: Request) {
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

    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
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

    // Generate download token
    const token = generateDownloadToken(session.user.id, productId);

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Download token error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
