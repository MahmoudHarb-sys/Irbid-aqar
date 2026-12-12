#!/bin/sh
# Build used by Vercel. If no database is connected yet, the site still builds;
# once Neon is added from the Storage tab, a Redeploy creates the tables.
set -e
npx prisma generate
if [ -n "$DATABASE_URL" ]; then
  DB="${DATABASE_URL_UNPOOLED:-$DATABASE_URL}"
  DATABASE_URL="$DB" npx prisma db push --skip-generate
  DATABASE_URL="$DB" npx tsx prisma/seed.ts
else
  echo "⚠️  No DATABASE_URL yet: add Neon from the Storage tab, then Redeploy."
fi
npx next build
