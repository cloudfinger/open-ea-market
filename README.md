# Open EA Market

Open EA Market is an open-source EA marketplace and membership platform for selling trading robots, indicators, and strategy downloads.

It is designed as a self-hosted alternative for creators who want to sell Expert Advisors, manage VIP access, publish downloadable strategy files, and accept payments without building a marketplace from scratch.

## Features

- Bilingual storefront for Simplified Chinese and English
- Product catalogue with categories, tags, thumbnails, and downloadable ZIP files
- Public product listing and product detail pages
- Member accounts, dashboard, profile settings, password reset, and email notifications
- Admin panel for products, categories, tags, users, orders, downloads, VIP members, and site settings
- VIP membership with manual renewal periods
- Affiliate/referral codes and referral tracking
- CMS-managed Terms of Service and Privacy Policy pages
- Stripe Checkout integration for card, WeChat Pay, and other enabled payment methods
- PostgreSQL database with Prisma ORM
- Standalone Next.js deployment support

## Tech Stack

- Next.js 16
- React 19
- Prisma
- PostgreSQL
- NextAuth
- Stripe Checkout
- Tailwind CSS
- shadcn/ui-style components

## Getting Started

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL, NextAuth, Stripe, email, and security values.

Generate Prisma client and sync the database:

```bash
npx prisma generate
npx prisma db push
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000/zh` in your browser.

## Stripe

The app uses Stripe Checkout. Configure these values in `.env`:

```env
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PAYMENT_METHOD_TYPES=card
```

For WeChat Pay, enable it in Stripe Dashboard first, then use:

```env
STRIPE_PAYMENT_METHOD_TYPES=wechat_pay,card
```

Webhook endpoint:

```text
https://your-domain.com/api/webhooks/stripe
```

Required event:

```text
checkout.session.completed
```

## Deployment Notes

This project uses Next.js standalone output. After building, copy static assets and public files into the standalone runtime:

```bash
npm run build
mkdir -p .next/standalone/.next/static
cp -a .next/static/. .next/standalone/.next/static/
rm -rf .next/standalone/public
cp -a public .next/standalone/public
cp .env .next/standalone/.env
node .next/standalone/server.js
```

For uploaded files, set `UPLOAD_DIR` to a persistent directory on your server.

## Repository Safety

Do not commit:

- `.env`
- `uploads/`
- `.next/`
- `node_modules/`
- local database/runtime folders

Use `.env.example` as the public template.

## License

License not selected yet.
