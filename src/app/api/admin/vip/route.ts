import { randomUUID } from "node:crypto";

import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { calculateVipPeriod, isVipPlan } from "@/lib/vip-membership";

const PAGE_SIZE = 20;

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";
    const skip = (page - 1) * PAGE_SIZE;
    const now = new Date();

    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status === "active") {
      where.role = "VIP";
      where.vipExpiresAt = { gt: now };
    } else if (status === "expired") {
      where.vipExpiresAt = { not: null, lte: now };
    } else if (status === "normal") {
      where.role = "NORMAL";
      where.vipExpiresAt = null;
    }

    const [users, total, activeVipUsers, expiredVipUsers, manualVipRecords] =
      await Promise.all([
        db.user.findMany({
          where,
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            vipExpiresAt: true,
            createdAt: true,
            subscriptions: {
              orderBy: { createdAt: "desc" },
              take: 3,
              select: {
                id: true,
                plan: true,
                status: true,
                currentPeriodStart: true,
                currentPeriodEnd: true,
                createdAt: true,
                stripeSubscriptionId: true,
              },
            },
          },
          orderBy: [{ vipExpiresAt: "desc" }, { createdAt: "desc" }],
          skip,
          take: PAGE_SIZE,
        }),
        db.user.count({ where }),
        db.user.count({
          where: {
            role: "VIP",
            vipExpiresAt: { gt: now },
          },
        }),
        db.user.count({
          where: {
            vipExpiresAt: { not: null, lte: now },
          },
        }),
        db.subscription.count({
          where: {
            stripeSubscriptionId: { startsWith: "manual_" },
          },
        }),
      ]);

    return NextResponse.json({
      users,
      pagination: {
        page,
        limit: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
      summary: {
        activeVipUsers,
        expiredVipUsers,
        manualVipRecords,
      },
    });
  } catch (error) {
    console.error("Get VIP users error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { userId, plan } = body;

    if (!userId || !isVipPlan(plan)) {
      return NextResponse.json({ error: "Invalid VIP extension request" }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const now = new Date();
    const { currentPeriodStart, currentPeriodEnd } = calculateVipPeriod(
      plan,
      now,
      user.vipExpiresAt
    );
    const role = user.role === "ADMIN" || user.role === "STAFF" ? user.role : "VIP";

    const updatedUser = await db.$transaction(async (tx) => {
      await tx.subscription.create({
        data: {
          userId: user.id,
          stripeSubscriptionId: `manual_${Date.now()}_${randomUUID()}`,
          plan,
          status: "ACTIVE",
          cancelAtPeriodEnd: false,
          currentPeriodStart,
          currentPeriodEnd,
        },
      });

      return tx.user.update({
        where: { id: user.id },
        data: {
          role,
          vipExpiresAt: currentPeriodEnd,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          vipExpiresAt: true,
        },
      });
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error("Extend VIP error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
