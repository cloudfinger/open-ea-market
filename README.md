# Open EA Market

Open EA Market is an open-source EA marketplace and membership platform for selling trading robots, indicators, and strategy downloads.

It is designed as a self-hosted alternative for creators who want to sell Expert Advisors, manage VIP access, publish downloadable strategy files, and accept payments without building a marketplace from scratch.

![Open EA Market storefront](docs/assets/open-ea-market-home.png)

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

### One-command Docker setup

The easiest way to run the full app, including PostgreSQL, is Docker Compose:

```bash
docker compose up --build
```

Open `http://localhost:3000/zh` in your browser.

Docker Compose will:

- start PostgreSQL
- build the Next.js standalone server
- wait for the database
- run `prisma db push`
- create the default admin account from environment variables
- start the web app on port `3000`
- keep uploads in a Docker volume

For custom settings, copy the Docker env template:

```bash
cp .env.docker.example .env.docker
```

Then edit `.env.docker` and restart:

```bash
docker compose --env-file .env.docker up --build -d
```

For a production domain, set at least:

```env
DOCKER_NEXTAUTH_URL=https://your-domain.com
DOCKER_NEXT_PUBLIC_APP_URL=https://your-domain.com
DOCKER_NEXTAUTH_SECRET=replace-with-a-long-random-secret
DOCKER_DOWNLOAD_SECRET=replace-with-a-long-random-secret
DOCKER_POSTGRES_PASSWORD=replace-with-a-strong-password
DOCKER_DATABASE_URL=postgresql://open_ea_market:replace-with-a-strong-password@db:5432/open_ea_market
DOCKER_DEFAULT_ADMIN_EMAIL=admin@your-domain.com
DOCKER_DEFAULT_ADMIN_PASSWORD=replace-with-a-strong-admin-password
```

If you want to expose a different host port:

```env
DOCKER_APP_PORT=8080
DOCKER_NEXTAUTH_URL=http://localhost:8080
DOCKER_NEXT_PUBLIC_APP_URL=http://localhost:8080
```

### Manual local setup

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

Create the default admin account from `.env`:

```bash
npm run setup:admin
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000/zh` in your browser.

## Default Admin

The first admin user can be created from environment variables:

```env
DEFAULT_ADMIN_EMAIL=admin@open.ea
DEFAULT_ADMIN_PASSWORD=Admin123456
DEFAULT_ADMIN_NAME=Admin
DEFAULT_ADMIN_RESET_PASSWORD=false
```

Docker maps the same values from `DOCKER_DEFAULT_ADMIN_*`.

The sample default login is `admin@open.ea` / `Admin123456`. If the admin user already exists, the setup script keeps the current password, so a password changed inside the website will not be overwritten on restart. Set `DEFAULT_ADMIN_RESET_PASSWORD=true` only when you intentionally want to reset it from the environment.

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

This project uses Next.js standalone output. The Docker image already copies the required standalone runtime, static assets, and public files.

If you deploy manually without Docker, copy static assets and public files into the standalone runtime after building:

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

### Docker operations

Start in the background:

```bash
docker compose up --build -d
```

View logs:

```bash
docker compose logs -f web
```

Stop services:

```bash
docker compose down
```

Update after pulling new code:

```bash
docker compose up --build -d
```

Backup the Docker PostgreSQL database:

```bash
docker compose exec db pg_dump -U open_ea_market open_ea_market > open-ea-market-backup.sql
```

Uploaded product files are stored in the `uploads_data` Docker volume.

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
