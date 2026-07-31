import { auth } from "./auth";
import { db } from "./db";
import { redirect } from "next/navigation";

export type UserRole = "NORMAL" | "VIP" | "STAFF" | "ADMIN";

export async function getSession() {
  const session = await auth();
  return session;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/auth/login");
  }
  return session;
}

export async function requireRole(roles: UserRole[]) {
  const session = await requireAuth();
  const userRole = session.user.role as UserRole;
  
  if (!roles.includes(userRole)) {
    redirect("/");
  }
  
  return session;
}

export async function requireAdmin() {
  return requireRole(["ADMIN"]);
}

export async function requireStaff() {
  return requireRole(["STAFF", "ADMIN"]);
}

export async function requireVip() {
  return requireRole(["VIP", "STAFF", "ADMIN"]);
}

export async function canDownload(userId: string, productId: string): Promise<boolean> {
  const user = await db.user.findUnique({ where: { id: userId } });
  const product = await db.product.findUnique({ where: { id: productId } });

  if (!user || !product) return false;

  // Soft deleted products - only purchased users can download
  if (!product.isActive) {
    const order = await db.order.findFirst({
      where: { userId, productId, status: "COMPLETED" },
    });
    return !!order;
  }

  // Free products - anyone can download
  if (product.isFree) return true;

  // Staff/Admin - always can download
  if (user.role === "STAFF" || user.role === "ADMIN") return true;

  // VIP free products - check if user is VIP
  if (product.isVipFree && user.role === "VIP") {
    const now = new Date();
    if (user.vipExpiresAt && user.vipExpiresAt > now) {
      return true;
    }
  }

  // Paid products - check if user has purchased
  const order = await db.order.findFirst({
    where: { userId, productId, status: "COMPLETED" },
  });
  return !!order;
}
