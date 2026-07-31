import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const nameEn = body.nameEn ? String(body.nameEn).trim() : null;
    const slug = String(body.slug || "").trim();
    const color = body.color ? String(body.color).trim() : null;
    const sortOrder = Number.parseInt(String(body.sortOrder ?? 0), 10);

    if (!name || !slug) {
      return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    }

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      return NextResponse.json({ error: "Sort order must be 0 or greater" }, { status: 400 });
    }

    const existingTag = await db.tag.findFirst({
      where: {
        slug,
        NOT: { id },
      },
      select: { id: true },
    });

    if (existingTag) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }

    const tag = await db.tag.update({
      where: { id },
      data: {
        name,
        nameEn,
        slug,
        color,
        sortOrder,
      },
    });

    return NextResponse.json(tag);
  } catch (error) {
    console.error("Update tag error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if tag exists
    const tag = await db.tag.findUnique({ where: { id } });
    if (!tag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    // Delete tag (cascade will delete product tags)
    await db.tag.delete({ where: { id } });

    return NextResponse.json({ message: "Tag deleted" });
  } catch (error) {
    console.error("Delete tag error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
