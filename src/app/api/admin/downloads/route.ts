import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const DOWNLOAD_TYPES = ["FREE", "VIP_FREE", "PURCHASED"] as const;

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "20", 10), 1), 100);
    const search = searchParams.get("search")?.trim() || "";
    const type = searchParams.get("type") || "";
    const skip = (page - 1) * limit;

    const where: Prisma.DownloadWhereInput = {};

    if (search) {
      where.OR = [
        { user: { email: { contains: search, mode: "insensitive" } } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { product: { name: { contains: search, mode: "insensitive" } } },
        { product: { nameEn: { contains: search, mode: "insensitive" } } },
        { orderId: { contains: search, mode: "insensitive" } },
      ];
    }

    if (DOWNLOAD_TYPES.includes(type as (typeof DOWNLOAD_TYPES)[number])) {
      if (type === "PURCHASED") {
        where.orderId = { not: null };
      } else if (type === "FREE") {
        where.orderId = null;
        where.product = { isFree: true };
      } else if (type === "VIP_FREE") {
        where.orderId = null;
        where.product = { isFree: false, isVipFree: true };
      }
    }

    const [downloads, total, totalDownloads, freeDownloads, vipFreeDownloads, purchasedDownloads] =
      await Promise.all([
        db.download.findMany({
          where,
          include: {
            user: {
              select: { id: true, email: true, name: true },
            },
            product: {
              select: {
                id: true,
                name: true,
                nameEn: true,
                isFree: true,
                isVipFree: true,
              },
            },
            order: {
              select: {
                id: true,
                amount: true,
                currency: true,
                status: true,
              },
            },
          },
          orderBy: { downloadedAt: "desc" },
          skip,
          take: limit,
        }),
        db.download.count({ where }),
        db.download.count(),
        db.download.count({
          where: {
            orderId: null,
            product: { isFree: true },
          },
        }),
        db.download.count({
          where: {
            orderId: null,
            product: { isFree: false, isVipFree: true },
          },
        }),
        db.download.count({
          where: {
            orderId: { not: null },
          },
        }),
      ]);

    return NextResponse.json({
      downloads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary: {
        totalDownloads,
        freeDownloads,
        vipFreeDownloads,
        purchasedDownloads,
      },
    });
  } catch (error) {
    console.error("Get downloads error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
