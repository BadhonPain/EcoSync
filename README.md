<div align="center">

# ♻️ EcoSync Client

**Smart Waste Collection & Recycling Platform — Web Application**

[![Live Demo](https://img.shields.io/badge/Live-Demo-16a34a?style=for-the-badge&logo=vercel&logoColor=white)](https://eco-sync-lac.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<p>
  <a href="https://eco-sync-lac.vercel.app/"><strong>Live App</strong></a> ·
  <a href="https://eco-sync-server.vercel.app/api/health"><strong>API Health</strong></a> ·
  <a href="#-getting-started"><strong>Getting Started</strong></a>
</p>

</div>

---

## 🌍 Overview

**EcoSync** is a role-based waste management platform that connects customers, operators, and administrators in one streamlined workflow. From pickup requests to collection, payment, and recycling insights — EcoSync makes waste operations transparent, trackable, and efficient.

## 🔗 Live URLs

| Service | URL |
|---|---|
| **Client (Web App)** | https://eco-sync-lac.vercel.app/ |
| **Server (API)** | https://eco-sync-server.vercel.app/ |
| **API Health Check** | https://eco-sync-server.vercel.app/api/health |

## ✨ Key Features

### Public Experience
- Modern landing pages for Home, Services, and Waste Categories
- Real platform stats powered by live backend data
- Responsive, polished UI with loading and error states

### Authentication & Security
- Email/password authentication and Google sign-in
- Forgot password & reset password flow
- Role-based access for **Admin**, **Operator**, and **Customer**
- Protected routes with session-aware navigation

### Customer Portal
- Create pickup requests with waste details
- Track request status and workflow progress
- Cancel requests before collection
- Pay securely through Stripe Checkout

### Operator Portal
- View assigned pickup requests
- Schedule collections and record actual collected weights
- Complete collections with recycling summary

### Admin Portal
- Manage categories, service areas, operators, and requests
- Approve/assign, reject, reassign, or safely manage requests
- Dashboard analytics with charts and real database metrics
- Detailed analytics page with date-range filtering

### Platform Extras
- Profile management with avatar upload
- In-app notifications
- EcoSync AI assistant chat widget
- Image uploads for supported workflows

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| Authentication | Better Auth (MongoDB adapter, JWT, Google OAuth) |
| Forms & Validation | React Hook Form, Zod |
| Charts | Recharts |
| Payments | Stripe Checkout (client redirect flow) |
| Icons/UI | Lucide React, Sonner |

## 📁 Project Structure

```text
app/
  (auth)/                 # Login, register, forgot/reset password
  (public)/               # Public pages
  admin/                  # Admin dashboard and management
  operator/               # Operator dashboard and workflow
  dashboard/              # Customer dashboard and requests
  api/auth/[...all]/      # Better Auth Next.js route handler

components/               # UI and feature components
lib/                      # API, auth, upload, and utility helpers
public/                   # Static images and icons
proxy.ts                  # Optimistic protected-route cookie check
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (recommended: latest LTS)
- npm
- A running EcoSync server API
- MongoDB database (used by Better Auth)
- Configured provider credentials (Google/Resend/Stripe) as needed

### 1. Clone & Install

```bash
git clone <your-client-repo-url>
cd EcoSync-client
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the client root (do **not** commit it). Use `.env.example` as a template.

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000

MONGODB_URI=
DB_NAME=ecosync-db

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

JWT_ISSUER=ecosync-client
JWT_AUDIENCE=ecosync-api

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Forgot password email (Resend)
RESEND_API_KEY=
EMAIL_FROM=EcoSync <onboarding@resend.dev>

# Optional admin seed script
ADMIN_NAME=
ADMIN_EMAIL=
ADMIN_PHONE=
ADMIN_PASSWORD=
```

### 3. Run the App

```bash
npm run dev
```

Open: **http://localhost:3000**

## 📜 Available Scripts

```bash
npm run dev         # Start Next.js development server
npm run build       # Create production build
npm run start       # Start production server
npm run lint        # Run ESLint
npm run typecheck   # Run TypeScript checks
npm run seed:admin  # Seed admin user (requires ADMIN_* env vars)
```

## ☁️ Deployment (Vercel)

The client is deployed on Vercel:

- **Production:** https://eco-sync-lac.vercel.app/

When deploying your own instance:

1. Import the client repository into Vercel.
2. Add the environment variables from `.env.example`.
3. Set:
   - `BETTER_AUTH_URL` = your deployed client URL
   - `NEXT_PUBLIC_APP_URL` = your deployed client URL
   - `NEXT_PUBLIC_API_URL` = your deployed server URL
4. Add Google OAuth redirect URI:
   - `https://<your-client-domain>/api/auth/callback/google`

## 🔒 Security Notes

- `.env` files are ignored by Git (`.env*`, except `.env.example`) — never commit secrets.
- Only `NEXT_PUBLIC_*` values are intended for browser exposure (app URL, API URL, Stripe publishable key).
- Sensitive values (auth secret, DB URI, Google/Resend credentials, admin seed credentials) remain server-side env configuration.
- `proxy.ts` provides an optimistic cookie check for protected routes; real session/role authorization is enforced by Better Auth/session checks and protected server APIs.
- The `public/` directory contains static assets only.

## 🤝 Related Repository

- **EcoSync Server (Express API):** https://eco-sync-server.vercel.app/

---

<div align="center">
  Built for a cleaner, smarter waste management experience.
</div>
