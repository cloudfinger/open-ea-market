import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createProductSlugBase, createUniqueProductSlug } from "@/lib/product-slug";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, nameEn, description, descriptionEn, price, isFree, isVipFree, categoryId, tagIds, thumbnailUrl, filePath, isActive } = body;

    // Validate required fields
    if (!name || !description || !categoryId || !filePath) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const slug = await createUniqueProductSlug(
      createProductSlugBase({ name, nameEn })
    );

    const product = await db.product.create({
      data: {
        slug,
        name,
        nameEn,
        description,
        descriptionEn,
        price: isFree ? 0 : price,
        isFree,
        isVipFree: isFree ? false : isVipFree,
        categoryId,
        thumbnailUrl,
        filePath,
        isActive,
        tags: {
          create: tagIds?.map((tagId: string) => ({ tagId })) || [],
        },
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
