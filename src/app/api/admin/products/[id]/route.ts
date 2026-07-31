import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createProductSlugBase, createUniqueProductSlug } from "@/lib/product-slug";

export async function PUT(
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
    const { name, nameEn, description, descriptionEn, price, isFree, isVipFree, categoryId, tagIds, thumbnailUrl, filePath, isActive } = body;

    const existingProduct = await db.product.findUnique({
      where: { id },
      select: { id: true, slug: true },
    });

    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const slug =
      existingProduct.slug ||
      (await createUniqueProductSlug(
        createProductSlugBase({ id, name, nameEn }),
        id
      ));

    // Delete existing tags
    await db.productTag.deleteMany({
      where: { productId: id },
    });

    const product = await db.product.update({
      where: { id },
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

    return NextResponse.json(product);
  } catch (error) {
    console.error("Update product error:", error);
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

    // Soft delete - set isActive to false
    await db.product.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ message: "Product deactivated" });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
