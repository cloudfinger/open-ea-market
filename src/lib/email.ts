import { getBrevoSenderName, getDefaultSiteName, getEmailFrom, requireEnv } from "./env";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

function parseEmailAddress(address: string) {
  const match = address.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);

  if (match) {
    return {
      name: match[1].replace(/^"|"$/g, "") || undefined,
      email: match[2],
    };
  }

  return {
    name: getBrevoSenderName(),
    email: address,
  };
}

export async function sendEmail({ to, subject, html, from }: SendEmailOptions) {
  const apiKey = requireEnv("BREVO_API_KEY");

  const fromAddress = from || getEmailFrom();
  const sender = parseEmailAddress(fromAddress);

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Brevo email send error:", details);
    throw new Error("Failed to send email");
  }

  return response.json();
}

export function generatePasswordResetEmail(resetLink: string, locale: string = "zh") {
  const isEnglish = locale === "en";
  const siteName = getDefaultSiteName();

  const subject = isEnglish ? "Reset Your Password" : "重置您的密码";

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #2563eb; margin-bottom: 24px;">
        ${isEnglish ? "Password Reset Request" : "密码重置请求"}
      </h1>
      <p>
        ${isEnglish
          ? "You requested to reset your password. Click the button below to set a new password:"
          : "您请求了密码重置。点击下面的按钮设置新密码："}
      </p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetLink}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
          ${isEnglish ? "Reset Password" : "重置密码"}
        </a>
      </div>
      <p style="color: #666; font-size: 14px;">
        ${isEnglish
          ? "This link will expire in 15 minutes. If you didn't request this, please ignore this email."
          : "此链接将在 15 分钟后过期。如果您没有请求重置密码，请忽略此邮件。"}
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;">
      <p style="color: #999; font-size: 12px;">${siteName}</p>
    </body>
    </html>
  `;

  return { subject, html };
}

export function generateRegistrationWelcomeEmail(loginLink: string, locale: string = "zh") {
  const isEnglish = locale === "en";
  const siteName = getDefaultSiteName();

  const subject = isEnglish ? `Welcome to ${siteName}!` : `欢迎加入 ${siteName}！`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #2563eb; margin-bottom: 24px;">
        ${isEnglish ? `Welcome to ${siteName}!` : `欢迎加入 ${siteName}！`}
      </h1>
      <p>
        ${isEnglish
          ? "Your account has been created successfully. You can now browse EA products, manage downloads, and explore VIP membership."
          : "你的账户已成功创建。现在可以浏览 EA 商品、管理下载，并了解 VIP 会员权益。"}
      </p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${loginLink}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
          ${isEnglish ? `Login to ${siteName}` : `登录 ${siteName}`}
        </a>
      </div>
      <p style="color: #666; font-size: 14px;">
        ${isEnglish
          ? "If you did not create this account, you can ignore this email."
          : "如果这不是你本人创建的账户，可以忽略此邮件。"}
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;">
      <p style="color: #999; font-size: 12px;">${siteName}</p>
    </body>
    </html>
  `;

  return { subject, html };
}

export function generatePurchaseSuccessEmail(
  productName: string,
  downloadLink: string,
  locale: string = "zh"
) {
  const isEnglish = locale === "en";
  const siteName = getDefaultSiteName();

  const subject = isEnglish ? "Purchase Successful!" : "购买成功！";

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #2563eb; margin-bottom: 24px;">
        ${isEnglish ? "Thank You for Your Purchase!" : "感谢您的购买！"}
      </h1>
      <p>
        ${isEnglish
          ? `You have successfully purchased <strong>${productName}</strong>.`
          : `您已成功购买 <strong>${productName}</strong>。`}
      </p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${downloadLink}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
          ${isEnglish ? "Download Now" : "立即下载"}
        </a>
      </div>
      <p style="color: #666; font-size: 14px;">
        ${isEnglish
          ? "You can download this product unlimited times from your dashboard."
          : "您可以从会员中心无限次下载此商品。"}
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;">
      <p style="color: #999; font-size: 12px;">${siteName}</p>
    </body>
    </html>
  `;

  return { subject, html };
}

export function generateVipWelcomeEmail(locale: string = "zh") {
  const isEnglish = locale === "en";
  const siteName = getDefaultSiteName();

  const subject = isEnglish ? "Welcome to VIP!" : "欢迎成为 VIP！";

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #2563eb; margin-bottom: 24px;">
        ${isEnglish ? "Welcome to VIP Membership!" : "欢迎成为 VIP 会员！"}
      </h1>
      <p>
        ${isEnglish
          ? "Congratulations! You are now a VIP member with the following benefits:"
          : "恭喜！您现在是 VIP 会员，享有以下权益："}
      </p>
      <ul style="margin: 24px 0; padding-left: 20px;">
        <li style="margin-bottom: 8px;">
          ${isEnglish ? "Unlimited downloads of VIP-free products" : "无限下载 VIP 免费商品"}
        </li>
        <li style="margin-bottom: 8px;">
          ${isEnglish ? "1-on-1 expert support" : "1 对 1 专家支持"}
        </li>
        <li style="margin-bottom: 8px;">
          ${isEnglish ? "Access to WeChat tech community" : "加入微信技术交流社群"}
        </li>
      </ul>
      <p>${isEnglish ? "Enjoy your VIP benefits!" : "尽情享受您的 VIP 权益吧！"}</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;">
      <p style="color: #999; font-size: 12px;">${siteName}</p>
    </body>
    </html>
  `;

  return { subject, html };
}
