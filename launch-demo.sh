#!/usr/bin/env bash
# =============================================================================
# Canteen Demo - one-command launch (SQLite, zero config)
#
#   ./launch-demo.sh
#
# Runs the full setup and starts the app on http://localhost:3000:
#   npm install
#   npx prisma generate
#   npx prisma migrate dev --name init
#   npx prisma db seed
#   npm run dev
#
# Demo accounts (DEMO_MODE=true, magic-link bypassed):
#   parent@demo.com  - parent portal
#   staff@demo.com   - staff dashboard
#   admin@demo.com   - admin
# =============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

BLUE='\033[0;34m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
log()  { echo -e "${BLUE}[canteen]${NC} $1"; }
ok()   { echo -e "${GREEN}[canteen]${NC} $1"; }
warn() { echo -e "${YELLOW}[canteen]${NC} $1"; }
die()  { echo -e "${RED}[canteen]${NC} $1" >&2; exit 1; }

START_TS=$(date +%s)

# --- 1. Environment file (fresh clone has none; .env is gitignored) ----------
if [ ! -f .env ]; then
  log "Creating .env from .env.example"
  cp .env.example .env
fi
export DEMO_MODE=true
export NEXT_PUBLIC_DEMO_MODE=true
export NEXTAUTH_SECRET="${NEXTAUTH_SECRET:-demo-secret-key-change-in-production-min-32-chars}"
export NEXTAUTH_URL="${NEXTAUTH_URL:-http://localhost:3000}"

# --- 2. Install dependencies ------------------------------------------------
log "Installing dependencies (npm install)"
npm install --prefer-offline --no-audit --no-fund

# --- 3. no-exec filesystem fallback -----------------------------------------
# Shared/Windows mounts (fuseblk/NTFS) can't execute node_modules/.bin shims or
# `npx`, and the bundled Prisma engines aren't executable there either. Detect
# that case and route the standard commands through `node` + a /tmp engine copy.
if [ ! -x node_modules/.bin/next ]; then
  warn "no-exec mount detected - routing npx/npm through node"
  PRISMA_ENGINES_DIR="/tmp/canteen-demo-prisma-engines"
  mkdir -p "$PRISMA_ENGINES_DIR"
  cp -rf node_modules/@prisma/engines/. "$PRISMA_ENGINES_DIR"/ 2>/dev/null || true
  chmod +x "$PRISMA_ENGINES_DIR"/* 2>/dev/null || true
  QENGINE=$(ls "$PRISMA_ENGINES_DIR"/libquery_engine* 2>/dev/null | head -1 || true)
  SENGINE=$(ls "$PRISMA_ENGINES_DIR"/schema-engine* 2>/dev/null | head -1 || true)
  [ -n "$QENGINE" ] && export PRISMA_QUERY_ENGINE_BINARY="$QENGINE"
  [ -n "$SENGINE" ] && export PRISMA_SCHEMA_ENGINE_BINARY="$SENGINE"

  npx() {
    if [ "${1:-}" = "prisma" ]; then shift; node node_modules/prisma/build/index.js "$@"; return; fi
    command npx "$@"
  }
  npm() {
    if [ "${1:-}" = "run" ] && [ "${2:-}" = "dev" ]; then
      shift 2; exec node node_modules/next/dist/bin/next dev "$@"; return
    fi
    command npm "$@"
  }
fi

# --- 4. Prisma: generate client, create + migrate SQLite DB, seed demo data --
log "Generating Prisma client (npx prisma generate)"
npx prisma generate

log "Creating SQLite database (npx prisma migrate dev --name init)"
npx prisma migrate dev --name init

log "Seeding demo menu + accounts (npx prisma db seed)"
npx prisma db seed

ELAPSED=$(( $(date +%s) - START_TS ))
ok "Setup complete in ${ELAPSED}s"

# --- 5. Start the dev server ------------------------------------------------
echo ""
ok "Canteen Demo ready -> http://localhost:3000"
echo "  Parent: parent@demo.com"
echo "  Staff:  staff@demo.com"
echo "  Admin:  admin@demo.com"
echo ""
log "Starting dev server (Ctrl+C to stop)"
echo ""

# npm run dev (intercepted above on no-exec mounts)
npm run dev