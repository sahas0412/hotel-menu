# Hotel Menu SaaS (QR Digital Menu + Management Panel)

A Next.js App Router luxury hotel digital menu platform backed by **Neon PostgreSQL** and ready for **Vercel** deployment.

## Structure

- `hotel-menu-saas/` — Next.js 14 application (Guest Menu at `/` & `/menu`, protected Management Panel at `/admin`)
- `hotel-menu-saas/db/schema.sql` — Neon PostgreSQL schema (`branding_settings`, `menu_items`, `orders`)
- `hotel-menu-saas/NEON_VERCEL_GUIDE.md` — Step-by-step Neon database + Vercel deployment instructions

## Quick Start

```bash
cd hotel-menu-saas
cp .env.example .env.local
npm install
npm run dev
```

See [NEON_VERCEL_GUIDE.md](./hotel-menu-saas/NEON_VERCEL_GUIDE.md) for full Neon PostgreSQL and Vercel setup details.
