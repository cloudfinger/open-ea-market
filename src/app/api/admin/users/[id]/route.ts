import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getVipPlanDurationDays } from "@/lib/vip-membership";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, role, password } = body;

    // Check if user exists
    const existingUser = await db.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent ADMIN from changing their own role
    if (id === session.user.id && role && role !== "ADMIN") {
      return NextResponse.json({ error: "Cannot change your own admin role" }, { status: 400 });
    }

    // Build update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (role && ["NORMAL", "VIP", "STAFF", "ADMIN"].includes(role)) {
      updateData.role = role;
      // Set VIP expiry if changing to VIP
      if (role === "VIP" && existingUser.role !== "VIP") {
        updateData.vipExpiresAt = new Date(
          Date.now() + getVipPlanDurationDays("MONTHLY") * 24 * 60 * 60 * 1000
        );
      }
      // Clear VIP expiry if changing from VIP
      if (role !== "VIP" && existingUser.role === "VIP") {
        updateData.vipExpiresAt = null;
      }
    }
    if (password && password.length >= 8) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        vipExpiresAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Update user error:", error);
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
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Prevent ADMIN from deleting themselves
    if (id === session.user.id) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
    }

    // Check if user exists
    const existingUser = await db.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent deleting the last ADMIN
    if (existingUser.role === "ADMIN") {
      const adminCount = await db.user.count({ where: { role: "ADMIN" } });
      if (adminCount <= 1) {
        return NextResponse.json({ error: "Cannot delete the last admin" }, { status: 400 });
      }
    }

    // Soft delete - change email to prevent reuse and clear sensitive data
    await db.user.update({
      where: { id },
      data: {
        email: `deleted_${id}@deleted.com`,
        name: "Deleted User",
        passwordHash: "deleted",
        stripeCustomerId: null,
      },
    });

    return NextResponse.json({ message: "User deleted" });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
