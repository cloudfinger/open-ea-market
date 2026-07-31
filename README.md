# Open EA Market

**English** | [简体中文](docs/README.zh-CN.md)

Open EA Market is an open-source marketplace and membership platform for selling EA strategies, trading robots, indicators, and downloadable trading files.

It is designed as a self-hosted, Docker-friendly alternative for creators who want to run their own EA store, manage VIP access, accept payments, send account emails, and control their customer data.

## Preview

### Desktop UI

![Open EA Market desktop UI](docs/assets/open-ea-market-desktop.png)

### Mobile UI

![Open EA Market mobile UI](docs/assets/open-ea-market-mobile.png)

## What You Get

- Public storefront for EA products and strategy downloads
- Product catalogue with categories, tags, thumbnails, pricing, and files
- Product detail pages with SEO-friendly slugs
- Member registration, login, dashboard, profile, password reset, and downloads
- Admin panel for products, categories, tags, users, orders, downloads, VIP members, CMS pages, and settings
- VIP membership management with manual renewal periods
- Affiliate/referral codes and referral tracking
- CMS-managed Terms of Service and Privacy Policy pages
- Stripe Checkout integration for paid products and VIP payments
- Stripe payment method support for card, WeChat Pay, and other enabled Stripe methods
- Brevo email integration for password reset and welcome emails
- PostgreSQL database with Prisma ORM
- Docker Compose one-command deployment

## Tech Stack

- Next.js 16
- React 19
- Prisma
- PostgreSQL
- NextAuth
- Stripe Checkout
- Brevo email
- Tailwind CSS
- shadcn/ui-style components

## Docker One-click Deployment

This is the recommended way to run Open EA Market. Docker Compose starts the web app and PostgreSQL together.

### 1. Copy the Docker environment template

```bash
cp .env.docker.example .env
```

Edit `.env` and set your domain, secrets, admin account, Stripe keys, and Brevo key.

For a local UI test, the template values are enough. Before testing payment or email, replace the Stripe and Brevo placeholders with your own keys:

```bash
docker compose up --build
```

Open:

```text
http://localhost:3000/zh
```

For production, run it in the background:

```bash
docker compose up --build -d
```

Docker Compose will automatically:

- start PostgreSQL
- build the Next.js standalone server
- wait for the database
- run `prisma db push`
- create the default admin account from `.env`
- start the website on the port configured by `DOCKER_APP_PORT`
- store uploaded product files in a Docker volume

## Required `.env` Values For Docker

At minimum, review these values before public deployment:

```env
DOCKER_APP_PORT=3000
DOCKER_CONTAINER_PORT=3000
DOCKER_HOSTNAME=0.0.0.0
DOCKER_UPLOAD_DIR=/app/uploads
DOCKER_MAX_IMAGE_SIZE_MB=2
DOCKER_MAX_PRODUCT_FILE_SIZE_MB=100

DOCKER_POSTGRES_PASSWORD=change-this-postgres-password
DOCKER_DATABASE_URL=postgresql://open_ea_market:change-this-postgres-password@db:5432/open_ea_market

DOCKER_NEXTAUTH_URL=https://your-domain.com
DOCKER_NEXT_PUBLIC_APP_URL=https://your-domain.com
DOCKER_NEXT_PUBLIC_DEFAULT_CURRENCY=CNY
DOCKER_NEXT_PUBLIC_DEFAULT_SITE_NAME=Open EA Market
DOCKER_NEXT_PUBLIC_DEFAULT_SITE_DESCRIPTION=Self-hosted EA marketplace
DOCKER_NEXT_PUBLIC_VIP_MONTHLY_DAYS=30
DOCKER_NEXT_PUBLIC_VIP_YEARLY_DAYS=365
DOCKER_NEXTAUTH_SECRET=change-this-nextauth-secret-minimum-32-characters
DOCKER_DOWNLOAD_SECRET=change-this-download-secret-minimum-32-characters
DOCKER_DOWNLOAD_TOKEN_TTL_MS=300000
DOCKER_PASSWORD_RESET_TOKEN_TTL_MS=900000

DOCKER_DEFAULT_SITE_NAME=Open EA Market
DOCKER_DEFAULT_SITE_NAME_EN=Open EA Market
DOCKER_DEFAULT_WECHAT_QRCODE_URL=

DOCKER_VIP_MONTHLY_PRICE=250
DOCKER_VIP_YEARLY_PRICE=800
DOCKER_VIP_MONTHLY_DAYS=30
DOCKER_VIP_YEARLY_DAYS=365

DOCKER_DEFAULT_ADMIN_EMAIL=admin@open.ea
DOCKER_DEFAULT_ADMIN_PASSWORD=Admin123456
DOCKER_DEFAULT_ADMIN_NAME=Admin
DOCKER_DEFAULT_ADMIN_RESET_PASSWORD=false

DOCKER_STRIPE_SECRET_KEY=sk_live_or_test_xxx
DOCKER_STRIPE_PUBLISHABLE_KEY=pk_live_or_test_xxx
DOCKER_STRIPE_WEBHOOK_SECRET=whsec_xxx
DOCKER_STRIPE_CURRENCY=cny
DOCKER_STRIPE_PAYMENT_METHOD_TYPES=card

DOCKER_BREVO_API_KEY=xkeysib_xxx
DOCKER_BREVO_SENDER_NAME=Open EA Market
DOCKER_EMAIL_FROM="Open EA Market <noreply@example.com>"

DOCKER_RUN_PRISMA_PUSH=true
DOCKER_DB_WAIT_TIMEOUT_MS=60000

DOCKER_LOGIN_RATE_LIMIT_MAX=5
DOCKER_LOGIN_RATE_LIMIT_WINDOW_MS=60000
DOCKER_REGISTER_RATE_LIMIT_MAX=3
DOCKER_REGISTER_RATE_LIMIT_WINDOW_MS=60000
DOCKER_DOWNLOAD_RATE_LIMIT_MAX=10
DOCKER_DOWNLOAD_RATE_LIMIT_WINDOW_MS=60000
DOCKER_API_RATE_LIMIT_MAX=100
DOCKER_API_RATE_LIMIT_WINDOW_MS=60000
```

For WeChat Pay through Stripe, enable WeChat Pay in your Stripe Dashboard first, then set:

```env
DOCKER_STRIPE_PAYMENT_METHOD_TYPES=wechat_pay,card
```

The app includes Stripe and Brevo integrations out of the box. You do not need to buy extra plugins from this project. Stripe and Brevo may still have their own account rules, fees, regions, and sending limits.

## Default Admin

The sample default admin login is:

```text
Email: admin@open.ea
Password: Admin123456
```

The default password is only used when the admin user is first created.

If you change the admin password inside the website, Docker restart or redeploy will not overwrite it as long as:

```env
DOCKER_DEFAULT_ADMIN_RESET_PASSWORD=false
```

Set it to `true` only when you intentionally want to reset the admin password from `.env`.

## Stripe Setup

The app uses Stripe Checkout.

Configure these values in `.env`:

```env
DOCKER_STRIPE_SECRET_KEY=sk_test_xxx
DOCKER_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
DOCKER_STRIPE_WEBHOOK_SECRET=whsec_xxx
DOCKER_STRIPE_CURRENCY=cny
DOCKER_STRIPE_PAYMENT_METHOD_TYPES=card
```

Webhook endpoint:

```text
https://your-domain.com/api/webhooks/stripe
```

Required event:

```text
checkout.session.completed
```

## Brevo Email Setup

Brevo is used for password reset and account emails.

Configure:

```env
DOCKER_BREVO_API_KEY=xkeysib_xxx
DOCKER_BREVO_SENDER_NAME=Open EA Market
DOCKER_EMAIL_FROM="Open EA Market <info@your-domain.com>"
```

Make sure the sender email or domain is verified in Brevo before testing production email delivery.

## Docker Operations

View logs:

```bash
docker compose logs -f web
```

Restart:

```bash
docker compose restart web
```

Stop:

```bash
docker compose down
```

Update after pulling new code:

```bash
git pull
docker compose up --build -d
```

Backup the Docker PostgreSQL database:

```bash
docker compose exec db pg_dump -U open_ea_market open_ea_market > open-ea-market-backup.sql
```

Uploaded product files are stored in the `uploads_data` Docker volume.

## Manual Local Development

Use this path only if you want to run without Docker.

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run setup:admin
npm run dev
```

Open:

```text
http://localhost:3000/zh
```

## Manual Production Notes

This project uses Next.js standalone output. The Docker image already handles this for you.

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

## Repository Safety

Do not commit:

- `.env`
- `uploads/`
- `.next/`
- `node_modules/`
- local database/runtime folders

Use `.env.docker.example` as the Docker deployment template and `.env.example` as the manual development template.

## License

License not selected yet.
