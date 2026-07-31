import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, nameEn, slug, sortOrder } = body;
    const parsedSortOrder = Number.parseInt(String(sortOrder ?? 0), 10);

    if (!name || !slug) {
      return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    }

    if (!Number.isInteger(parsedSortOrder) || parsedSortOrder < 0) {
      return NextResponse.json({ error: "Sort order must be 0 or greater" }, { status: 400 });
    }

    // Check if slug already exists
    const existing = await db.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }

    const category = await db.category.create({
      data: { name, nameEn, slug, sortOrder: parsedSortOrder },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
