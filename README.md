# Canteen Demo

A complete **Next.js 14 (App Router) + TypeScript + Tailwind** school-canteen ordering
system: a parent portal (menu → cart → checkout → order history) and a staff dashboard
(daily orders, prep quantities, status progression).

Runs **zero-config on SQLite** for the demo, and swaps to **PostgreSQL** for production.

## Quick start (SQLite, zero config)

```bash
./launch-demo.sh
```

That one script runs the full setup and opens **http://localhost:3000**:

```
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

The first run takes ~20–40s (dominated by `npm install`). The script is idempotent —
re-running reuses `node_modules` and the seeded `prisma/dev.db`.

### Demo accounts (DEMO_MODE=true)

`DEMO_MODE=true` enables **auto-provisioned demo users** and **bypasses the email magic
link** — the sign-in page shows one-click buttons and any email works:

| Role   | Email             |
|--------|-------------------|
| Parent | `parent@demo.com` |
| Staff  | `staff@demo.com`  |
| Admin  | `admin@demo.com`  |

The seed also creates a demo menu (4 categories, 24 items) plus sample orders.

## Environment

`.env` is created from `.env.example` on first launch. Key flags:

| Variable              | Demo                    | Production                          |
|-----------------------|-------------------------|-------------------------------------|
| `DEMO_MODE`           | `true`                  | `false`                             |
| `DATABASE_URL`        | unused (SQLite file)    | PostgreSQL connection string        |
| `NEXTAUTH_URL`        | `http://localhost:3000` | `https://canteen.palmychemist.nz`   |
| `NEXTAUTH_SECRET`     | dev placeholder         | strong 32+ char secret              |
| `EMAIL_SERVER_*`      | unused                  | SMTP config for magic links         |

## Database

`prisma/schema.prisma` uses **`provider = "sqlite"`** (file `prisma/dev.db`) with a
comment block explaining the PostgreSQL swap. SQLite has no native enums/arrays, so
`role`/`status`/`paymentMethod` are `String` and `allergens`/`dietaryInfo` are JSON
strings (parsed to arrays in `src/app/api/menu/route.ts`).

### Swap to PostgreSQL for production

1. In `prisma/schema.prisma`, change `provider = "sqlite"` → `"postgresql"` and set
   `url = env("DATABASE_URL")`.
2. `export DATABASE_URL=postgres://…`
3. `rm -rf prisma/migrations && npx prisma migrate dev --name init` (regenerate for PG)
4. `npx prisma db seed`

## Deploy to canteen.palmychemist.nz (Vercel + GitHub)

The repo ships with `vercel.json` (Next.js framework + env template) and
`.github/workflows/` (CI + Vercel deploy).

### 1. Create the Vercel project

- Import `superlik/canteen-demo` into Vercel (framework auto-detected as Next.js).
- Add the environment variables from the `env` block in `vercel.json`
  (Vercel → Project → Settings → Environment Variables), or create them as Vercel
  **secrets** referenced as `@canteen-*`:
  `NEXTAUTH_SECRET`, `DATABASE_URL`, `NEXTAUTH_URL`, `EMAIL_SERVER_*`.
- `NEXTAUTH_URL` = `https://canteen.palmychemist.nz`.

> **Live demo needs a database.** Vercel's filesystem is read-only/ephemeral, so the
> SQLite file cannot serve a public deployment. For the live URL, either attach a free
> **PostgreSQL** (Vercel Postgres / Neon / Supabase), set `DATABASE_URL`, and follow the
> PostgreSQL swap above (set `DEMO_MODE=false`), **or** keep `DEMO_MODE=true` for a
> local-only demo. The deploy runbook below assumes PostgreSQL for the public site.

### 2. Custom domain + DNS

In Vercel → Project → **Domains**, add `canteen.palmychemist.nz`. Vercel shows the DNS
record to create. At your DNS provider for `palmychemist.nz`, add:

```
Type:  CNAME
Name:  canteen
Value: cname.vercel-dns.com
```

Vercel **auto-provisions a Let's Encrypt SSL certificate** once the CNAME resolves
(usually within a few minutes). No manual cert work is required.

### 3. GitHub Actions

`.github/workflows/deploy.yml`:

- **push to `main`** → Vercel **preview** deployment
- **push a `v*` tag / publish a release** → Vercel **production** (`--prod`)

Required repository secrets (Settings → Secrets and variables → Actions):

```
VERCEL_TOKEN        # from Vercel → Account Settings → Tokens
VERCEL_ORG_ID       # Vercel project → Settings → General
VERCEL_PROJECT_ID   # Vercel project → Settings → General
```

`.github/workflows/ci.yml` runs lint + typecheck + build on every push/PR (SQLite, no
external services).

### 4. Cut a release

```bash
git tag v0.1.0 && git push origin v0.1.0   # -> production deploy
```

## Scripts

| Command              | Description                          |
|----------------------|--------------------------------------|
| `./launch-demo.sh`   | Full SQLite setup + dev server       |
| `npm run dev`        | Dev server                           |
| `npm run build`      | Production build                     |
| `npm run lint`       | ESLint                               |
| `npm run typecheck`  | `tsc --noEmit`                       |
| `npm run db:seed`    | Seed demo data (`prisma db seed`)    |
| `npm run db:studio`  | Prisma Studio                        |

## Project structure

```
src/
├── app/
│   ├── (parent)/   # menu, cart, orders
│   ├── (staff)/    # dashboard, orders/list
│   ├── api/        # auth, menu, cart, checkout, orders, staff/orders
│   └── auth/       # signin, verify-request, error
├── components/     # ui + layout
└── lib/            # auth.ts, prisma.ts, email.ts, utils.ts
prisma/             # schema.prisma, seed.ts, migrations/
```

## License

MIT — free to use as a demo or starting point.