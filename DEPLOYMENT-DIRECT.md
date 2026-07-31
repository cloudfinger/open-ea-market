# Direct Deployment

Open EA Market is Docker-first. For production and UAT, use:

```bash
cp .env.docker.example .env
docker compose up --build -d
```

Manual deployment is still possible, but all runtime values must come from `.env`.
Do not add server paths, ports, domains, database passwords, Stripe keys, Brevo keys,
or admin credentials directly to scripts or source files.

Required manual steps:

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run setup:admin
npm run build
npm run start
```

For standalone output, copy the generated static assets and public files into the
standalone runtime after `npm run build`:

```bash
mkdir -p .next/standalone/.next/static
cp -a .next/static/. .next/standalone/.next/static/
rm -rf .next/standalone/public
cp -a public .next/standalone/public
cp .env .next/standalone/.env
node .next/standalone/server.js
```
