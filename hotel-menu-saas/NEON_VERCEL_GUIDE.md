# Neon Database + Vercel Deployment Guide

## 1. Create Your Neon PostgreSQL Database

1. Sign in at **[https://console.neon.tech](https://console.neon.tech)** (free tier works out of the box).
2. Click **Create a project** (e.g., name it `hotel-menu-saas`).
3. On the Project Dashboard, click **Connection Details** and copy the **Connection string**:
   ```text
   postgresql://neondb_owner:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require
   ```
4. **Automatic Table Setup:** When the app first receives a request with `DATABASE_URL` configured, it automatically creates `branding_settings`, `menu_items`, and `orders` and seeds the initial luxury menu.
   - *(Optional)* You can also view or run the SQL manually in Neon's **SQL Editor** using [`db/schema.sql`](./db/schema.sql).

---

## 2. Configure Local Environment in VS Code

1. Open the project folder (`Hotel menu cards`) in VS Code.
2. Inside `hotel-menu-saas/`, create a file named `.env.local` (copy from `.env.example`):
   ```env
   DATABASE_URL="postgresql://YOUR_NEON_CONNECTION_STRING"
   ADMIN_PASSWORD="your-strong-manager-password"
   AUTH_SECRET="replace-with-a-long-random-secret-string"
   ```
   > **Note:** Never commit `.env.local` to Git (it is already ignored in `.gitignore`).
3. Start the app locally:
   ```bash
   cd hotel-menu-saas
   npm install
   npm run dev
   ```
   - **Guest Menu (Customer View):** `http://localhost:3000` or `http://localhost:3000/menu`
   - **Management Panel (Staff Only):** `http://localhost:3000/admin`

---

## 3. Deploy to Vercel

1. Push your repository to GitHub (without `node_modules/`, `.next/`, or `.env.local`).
2. Go to **[https://vercel.com/new](https://vercel.com/new)** and import your GitHub repository (`hotel-menu`).
3. **IMPORTANT — Root Directory:**
   - Under **Root Directory**, click **Edit** and select `hotel-menu-saas`.
4. **Environment Variables:** Add the following under **Environment Variables**:
   - `DATABASE_URL` → Your Neon PostgreSQL connection string *(Tip: you can also connect Neon via Vercel **Storage → Marketplace → Neon**, which injects `DATABASE_URL` automatically)*
   - `ADMIN_PASSWORD` → Your secret password for logging into `/admin`
   - `AUTH_SECRET` → A random 32+ character string (e.g. from `openssl rand -hex 32`)
5. Click **Deploy**.

---

## 4. Using Guest Menu, QR Codes & Live Order Alerts

- **Guest Menu (`/` & `/menu`):**
  - Strictly customer-facing with no links or access to the Management Panel.
  - Supports table-specific URLs such as `/menu?table=12`.
- **Management Panel (`/admin`):**
  - Protected by `ADMIN_PASSWORD`.
  - **Menu Items:** Click any price to edit inline, click any dish thumbnail or **Edit** to change the **food photo** (upload from device or paste URL), toggle stock availability, pin featured dishes, or add/delete items. All changes save to Neon and appear on the Guest Menu automatically.
  - **QR & Menu Links:** Copy your master menu link or generate and download printable **Table QR Cards** (`?table=1`, `?table=2`, etc.).
  - **Live Orders:** Polls automatically every 4 seconds for new guest orders, showing an unread badge, desktop/sound alert chime, and workflow buttons (`Accept & Prepare` → `Mark as Served`).
- **White-Label Settings:** Customize hotel name, upload hotel logo, change theme accent color, currency (`USD`, `LKR`, `EUR`, etc.), and table prefix.
