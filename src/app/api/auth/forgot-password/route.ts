import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { loginRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { sendEmail, generatePasswordResetEmail } from "@/lib/email";
import { getAppUrl, requirePositiveNumberEnv } from "@/lib/env";

export async function POST(request: Request) {
  try {
    // Rate limiting
    const ip = getClientIp(request);
    const rateLimitResult = loginRateLimit.check(ip);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, locale } = body;
    const normalizedLocale = locale === "en" ? "en" : "zh";

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Find user
    const user = await db.user.findUnique({
      where: { email },
    });

    // Don't reveal if user exists or not
    if (!user) {
      return NextResponse.json(
        { message: "If an account exists, a reset link has been sent" },
        { status: 200 }
      );
    }

    // Generate reset token
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + requirePositiveNumberEnv("PASSWORD_RESET_TOKEN_TTL_MS"));

    // Delete old tokens for this user
    await db.passwordReset.deleteMany({
      where: { userId: user.id },
    });

    // Create new reset token
    await db.passwordReset.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    // Send email with reset link
    const resetLink = `${getAppUrl()}/${normalizedLocale}/auth/reset-password?token=${token}`;
    const { subject, html } = generatePasswordResetEmail(resetLink, normalizedLocale);

    try {
      await sendEmail({ to: email, subject, html });
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
      // Don't reveal email sending failure to user
    }

    return NextResponse.json(
      { message: "If an account exists, a reset link has been sent" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
