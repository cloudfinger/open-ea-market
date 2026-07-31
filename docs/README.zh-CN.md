# Open EA Market

[English](../README.md) | **简体中文**

Open EA Market 是一个开源 EA 策略商城和会员系统，适合任何希望把自己的 EA、指标、交易机器人或自动化交易策略产品化、私域化、商业化的创作者和团队。

如果你已经开发了自己的交易策略作品，本项目可以帮助你快速搭建一个属于自己的 EA Market，用来展示产品、管理会员、提供文件下载、记录订单、追踪推荐关系，并通过 Stripe 接入海外收款。

项目支持 Docker 一键部署，内置后台管理、VIP 会员、下载记录、推荐码、Stripe Checkout 收款接口、Brevo 邮件发送和中英文双语界面。你只需要复制 `.env.docker.example` 为 `.env`，修改域名、数据库密码、管理员账号、Stripe 和 Brevo 参数，就可以启动完整网站。

目标很简单：让 EA 创作者不再只能依赖第三方平台，而是可以低成本拥有自己的策略商城，把作品变成可销售、可运营、可沉淀用户资产的长期业务。

## 界面预览

### Desktop UI

![Open EA Market 桌面端界面](assets/open-ea-market-desktop.png)

### Mobile UI

![Open EA Market 移动端界面](assets/open-ea-market-mobile.png)

## 主要功能

- EA 产品与策略下载商城首页
- 商品分类、标签、缩略图、价格和文件管理
- SEO 友好的商品详情页 URL
- 会员注册、登录、个人中心、资料设置、重置密码和下载中心
- 管理后台：商品、分类、标签、用户、订单、下载记录、VIP 会员、CMS 页面和网站设置
- VIP 会员管理与手动续期
- 推荐码 / 邀请链接 / 推荐关系追踪
- 服务条款和隐私政策 CMS 管理
- Stripe Checkout 收款接口，支持单品购买和 VIP 付款
- 支持 Stripe 已启用的银行卡、WeChat Pay 等付款方式
- Brevo 邮件发送，用于重置密码和欢迎邮件
- PostgreSQL + Prisma ORM
- Docker Compose 一键部署

## 技术栈

- Next.js 16
- React 19
- Prisma
- PostgreSQL
- NextAuth
- Stripe Checkout
- Brevo Email
- Tailwind CSS
- shadcn/ui 风格组件

## Docker 一键部署

这是推荐的部署方式。Docker Compose 会同时启动网站和 PostgreSQL。

### 1. 复制 Docker 环境变量模板

```bash
cp .env.docker.example .env
```

修改 `.env` 里的域名、密钥、管理员账号、Stripe keys 和 Brevo key。

本地测试可以直接运行：

```bash
docker compose up --build
```

打开：

```text
http://localhost:3000/zh
```

正式部署建议后台运行：

```bash
docker compose up --build -d
```

Docker Compose 会自动完成：

- 启动 PostgreSQL
- 构建 Next.js standalone server
- 等待数据库启动
- 执行 `prisma db push`
- 根据 `.env` 创建默认管理员账号
- 启动网站，默认端口是 `3000`
- 使用 Docker volume 保存上传的商品文件

## Docker 必改 `.env` 参数

公开部署前至少检查这些参数：

```env
DOCKER_APP_PORT=3000

DOCKER_POSTGRES_PASSWORD=change-this-postgres-password
DOCKER_DATABASE_URL=postgresql://open_ea_market:change-this-postgres-password@db:5432/open_ea_market

DOCKER_NEXTAUTH_URL=https://your-domain.com
DOCKER_NEXT_PUBLIC_APP_URL=https://your-domain.com
DOCKER_NEXTAUTH_SECRET=change-this-nextauth-secret-minimum-32-characters
DOCKER_DOWNLOAD_SECRET=change-this-download-secret-minimum-32-characters

DOCKER_DEFAULT_ADMIN_EMAIL=admin@open.ea
DOCKER_DEFAULT_ADMIN_PASSWORD=Admin123456
DOCKER_DEFAULT_ADMIN_RESET_PASSWORD=false

DOCKER_STRIPE_SECRET_KEY=sk_live_or_test_xxx
DOCKER_STRIPE_PUBLISHABLE_KEY=pk_live_or_test_xxx
DOCKER_STRIPE_WEBHOOK_SECRET=whsec_xxx
DOCKER_STRIPE_PAYMENT_METHOD_TYPES=card

DOCKER_BREVO_API_KEY=xkeysib_xxx
DOCKER_EMAIL_FROM=noreply@example.com
```

如果要通过 Stripe 使用 WeChat Pay，需要先在 Stripe Dashboard 开通 WeChat Pay，然后设置：

```env
DOCKER_STRIPE_PAYMENT_METHOD_TYPES=wechat_pay,card
```

本项目已经内置 Stripe 和 Brevo 接口，不需要额外购买本项目的插件。Stripe 和 Brevo 自身可能会有账号规则、地区限制、手续费和发送额度。

## 默认管理员账号

示例默认管理员账号：

```text
Email: admin@open.ea
Password: Admin123456
```

默认密码只会在首次创建管理员账号时使用。

如果你在网站后台修改了管理员密码，只要保持：

```env
DOCKER_DEFAULT_ADMIN_RESET_PASSWORD=false
```

之后 Docker restart 或重新部署都不会覆盖你的新密码。只有当你明确想用 `.env` 重设管理员密码时，才把它改成 `true`。

## Stripe 收款设置

系统使用 Stripe Checkout。

在 `.env` 中配置：

```env
DOCKER_STRIPE_SECRET_KEY=sk_test_xxx
DOCKER_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
DOCKER_STRIPE_WEBHOOK_SECRET=whsec_xxx
DOCKER_STRIPE_PAYMENT_METHOD_TYPES=card
```

Webhook endpoint：

```text
https://your-domain.com/api/webhooks/stripe
```

需要监听的事件：

```text
checkout.session.completed
```

## Brevo 邮件设置

Brevo 用于发送重置密码邮件和账号通知邮件。

在 `.env` 中配置：

```env
DOCKER_BREVO_API_KEY=xkeysib_xxx
DOCKER_EMAIL_FROM=EA Hub <info@your-domain.com>
```

正式发送前，请先在 Brevo 验证 sender email 或 domain。

## Docker 常用命令

查看网站日志：

```bash
docker compose logs -f web
```

重启网站：

```bash
docker compose restart web
```

停止服务：

```bash
docker compose down
```

拉取新代码后更新：

```bash
git pull
docker compose up --build -d
```

备份 Docker PostgreSQL 数据库：

```bash
docker compose exec db pg_dump -U open_ea_market open_ea_market > open-ea-market-backup.sql
```

上传的商品文件会保存在 `uploads_data` Docker volume 中。

## 手动本地开发

如果你不想用 Docker，可以使用手动开发方式：

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run setup:admin
npm run dev
```

打开：

```text
http://localhost:3000/zh
```

## 手动生产部署说明

项目使用 Next.js standalone output。Docker image 已经自动处理这部分。

如果你不用 Docker，需要在 build 后复制 static assets 和 public files：

```bash
npm run build
mkdir -p .next/standalone/.next/static
cp -a .next/static/. .next/standalone/.next/static/
rm -rf .next/standalone/public
cp -a public .next/standalone/public
cp .env .next/standalone/.env
node .next/standalone/server.js
```

上传文件请把 `UPLOAD_DIR` 设置成服务器上的持久化目录。

## 仓库安全

不要提交：

- `.env`
- `uploads/`
- `.next/`
- `node_modules/`
- 本地数据库或运行时目录

`.env.docker.example` 是 Docker 部署模板，`.env.example` 是手动开发模板。

## License

License not selected yet.
