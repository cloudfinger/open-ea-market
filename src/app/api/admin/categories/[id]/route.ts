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
    const data: {
      name?: string;
      nameEn?: string | null;
      slug?: string;
      sortOrder?: number;
    } = {};

    if (Object.hasOwn(body, "name")) {
      const name = String(body.name || "").trim();
      if (!name) {
        return NextResponse.json({ error: "Name is required" }, { status: 400 });
      }
      data.name = name;
    }

    if (Object.hasOwn(body, "nameEn")) {
      data.nameEn = body.nameEn ? String(body.nameEn).trim() : null;
    }

    if (Object.hasOwn(body, "slug")) {
      const slug = String(body.slug || "").trim();
      if (!slug) {
        return NextResponse.json({ error: "Slug is required" }, { status: 400 });
      }

      const existingCategory = await db.category.findFirst({
        where: {
          slug,
          NOT: { id },
        },
        select: { id: true },
      });

      if (existingCategory) {
        return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
      }

      data.slug = slug;
    }

    if (Object.hasOwn(body, "sortOrder")) {
      const parsedSortOrder = Number.parseInt(String(body.sortOrder ?? 0), 10);
      if (!Number.isInteger(parsedSortOrder) || parsedSortOrder < 0) {
        return NextResponse.json({ error: "Sort order must be 0 or greater" }, { status: 400 });
      }
      data.sortOrder = parsedSortOrder;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No category fields to update" }, { status: 400 });
    }

    const category = await db.category.update({
      where: { id },
      data,
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error("Update category error:", error);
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

    // Check if category has products
    const category = await db.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (category._count.products > 0) {
      return NextResponse.json(
        { error: "Cannot delete category with products" },
        { status: 400 }
      );
    }

    await db.category.delete({ where: { id } });

    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
