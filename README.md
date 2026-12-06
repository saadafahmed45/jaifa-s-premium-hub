# JAIFA — Luxury Fashion House & Dhaka Atelier

A full-stack luxury fashion e-commerce platform crafted with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Swiper.js, MongoDB + Mongoose, MongoDB Image Storage, and Auth.js (Google OAuth + Credentials).

## Design System

- **Palette:** Pearl Blush Cream (`#FDF7F5`), Blush Silk Rose (`#F4E1E3`), Dusty Rose Beige (`#DFC4C8`), Velvet Cocoa-Plum (`#342327`), Dusty Rosewood (`#9A5665`), Warm Mauve Taupe (`#7D6368`), Pure White (`#FFFFFF`)
- **Typography:** `Cormorant Garamond` (Editorial Serif) & `Inter` (UI/Body Sans)
- See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the complete typography scale, grid rhythm, and homepage hierarchy.

## Quick Start

1. Copy `.env.example` to `.env.local` and configure:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `AUTH_SECRET` (`npx auth secret`)
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` (Google Cloud Console OAuth 2.0)
   - `ADMIN_EMAILS` (comma-separated admin emails)
2. Install & run:
   ```bash
   npm install
   npm run dev
   ```
3. Seed MongoDB catalog & upload photography assets into MongoDB image storage:
   - Sign in as admin (`/auth/signin`) and visit `/admin`, then click **Seed Catalog & Images to MongoDB** (or `POST /api/seed`).

## Vercel Deployment

- Import the repository in Vercel.
- Add all variables from `.env.example` in Vercel Project Settings -> Environment Variables (`AUTH_URL` set to your `https://your-domain.vercel.app`).
- Update your Google OAuth Authorized Redirect URI to `https://your-domain.vercel.app/api/auth/callback/google`.
