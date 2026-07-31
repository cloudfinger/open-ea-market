#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "Waiting for PostgreSQL..."
  node <<'NODE'
const net = require("net");

const databaseUrl = process.env.DATABASE_URL;
const timeoutMs = Number(process.env.DB_WAIT_TIMEOUT_MS || 60000);
const startedAt = Date.now();
let target;

try {
  target = new URL(databaseUrl);
} catch (error) {
  console.error("Invalid DATABASE_URL:", error.message);
  process.exit(1);
}

const host = target.hostname;
const port = Number(target.port || 5432);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function canConnect() {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port }, () => {
      socket.end();
      resolve(true);
    });

    socket.setTimeout(2000);
    socket.on("error", () => resolve(false));
    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

(async () => {
  while (Date.now() - startedAt < timeoutMs) {
    if (await canConnect()) {
      console.log(`PostgreSQL is reachable at ${host}:${port}`);
      process.exit(0);
    }
    await sleep(1000);
  }

  console.error(`PostgreSQL was not reachable at ${host}:${port} within ${timeoutMs}ms`);
  process.exit(1);
})();
NODE
fi

if [ "${RUN_PRISMA_PUSH:-true}" != "false" ]; then
  echo "Syncing Prisma schema..."
  npx prisma db push
fi

node scripts/create-default-admin.js

exec "$@"
