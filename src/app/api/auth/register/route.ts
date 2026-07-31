import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { generateRegistrationWelcomeEmail, sendEmail } from "@/lib/email";
import {
  generateUniqueAffiliateCode,
  normalizeReferralCode,
} from "@/lib/affiliates";
import { getAppUrl } from "@/lib/env";

export async function POST(request: Request) {
  try {
    // Rate limiting
    const ip = getClientIp(request);
    const rateLimitResult = registerRateLimit.check(ip);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { name, email, password, locale, referralCode } = body as {
      name?: string;
      email?: string;
      password?: string;
      locale?: string;
      referralCode?: string;
    };
    const normalizedLocale = locale === "en" ? "en" : "zh";
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedReferralCode = normalizeReferralCode(referralCode);

    // Validation
    if (!name || !normalizedEmail || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await db.$transaction(async (tx) => {
      const referrer = normalizedReferralCode
        ? await tx.user.findUnique({
            where: { affiliateCode: normalizedReferralCode },
            select: { id: true },
          })
        : null;

      if (normalizedReferralCode && !referrer) {
        throw new Error("INVALID_REFERRAL_CODE");
      }

      const affiliateCode = await generateUniqueAffiliateCode(async (code) => {
        const existingCode = await tx.user.findUnique({
          where: { affiliateCode: code },
          select: { id: true },
        });
        return !!existingCode;
      });

      const createdUser = await tx.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
          role: "NORMAL",
          affiliateCode,
        },
      });

      if (referrer) {
        await tx.referral.create({
          data: {
            referrerId: referrer.id,
            referredId: createdUser.id,
            code: normalizedReferralCode!,
          },
        });
      }

      return createdUser;
    });

    const loginLink = `${getAppUrl()}/${normalizedLocale}/auth/login`;
    const { subject, html } = generateRegistrationWelcomeEmail(loginLink, normalizedLocale);

    try {
      await sendEmail({ to: normalizedEmail, subject, html });
    } catch (emailError) {
      console.error("Failed to send registration welcome email:", emailError);
    }

    return NextResponse.json(
      { message: "User created successfully", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_REFERRAL_CODE") {
      return NextResponse.json(
        { error: "Invalid referral code", code: "INVALID_REFERRAL_CODE" },
        { status: 400 }
      );
    }

    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
