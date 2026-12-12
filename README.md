# Zaheed Perfumes — Full-Stack Luxury E-Commerce Platform

A full-stack Next.js (App Router) + Prisma ORM luxury fragrance e-commerce storefront and dedicated Admin Portal built for **Zaheed Perfumes** (Jogeshwari East, Mumbai).

## Key Features

### Customer Storefront (`/`)
- **Obsidian Noir & Brushed Gold** default theme with **Light Mode / Dark Mode** toggle
- **Collection-First Homepage** with interactive **Tap-a-Note** filter, **10 ml / 30 ml / 50 ml** live bottle image switching, and direct Add to Bag
- **Fragrance Notes Pyramid**, **Scent Performance Meters**, **Spray Count Value Guide**, **Arabian Scent Layering**, and **Pincode Delivery Estimator** on product pages
- **Gift Hamper Builder** (`/discovery-pack`) — any 3 × 10ml for ₹399 with automatic ₹48 savings
- **3-Tier Golden Cart Rewards Bar** (₹499 Free Shipping → ₹999 Free 10ml Mystery Spray → ₹1,499 ₹100 VIP Off)
- **Fragrance Consultation Quiz** (`/scent-finder`), **Compare 2 Scents** (`/compare`), **Wishlist**, and **Guest Order Tracking** (`/track`)
- **100% Prepaid Razorpay Checkout** (`/checkout`) with Royal Gold Gift Wrap & Note option, Promo Codes, and Webhook (`/api/webhooks/razorpay`)
- **SEO & Razorpay Approval Ready**: Dynamic OpenGraph metadata, Product JSON-LD, `/sitemap.xml`, `/robots.txt`, and Policy Pages (`/policies/*`)

### Dedicated Admin Portal (`/admin`)
- Role-protected **Admin Login Gate** (`admin@zaheedperfumes.com` / `admin123` in local seed — change before production)
- **Sales & Revenue Reports** (Single Day, Custom Date Range, Weekly, Monthly) + **1-Click CSV Export**
- **Full Fragrance CRUD** (Add/Edit title, notes, images/upload, per-size pricing & stock, quick stock controls)
- **Orders Manager** with live status updates & **1-Click Printable Invoice / Packing Slip**
- **Promo Codes Manager** (create, track total usage, edit max usage limits)
- **Customer Directory** & **Customer Reviews Moderation**

## Local Development

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (Storefront) and [http://localhost:3000/admin](http://localhost:3000/admin) (Admin Portal).

## Production Deployment (Vercel / Netlify + PostgreSQL)
1. Create a free PostgreSQL database on **Neon** (`neon.tech`) or **Supabase** (`supabase.com`).
2. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
3. Import this GitHub repository in **Vercel** or **Netlify** and add the environment variables from `.env.example`.
4. Run `npx prisma db push && npm run db:seed` against your production `DATABASE_URL`.
