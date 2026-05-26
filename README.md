# MobileTrack

Full-stack inventory and transaction management for second-hand mobile phone shops.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), Tailwind CSS, shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** MongoDB Atlas (Mongoose)
- **Images:** Cloudinary
- **Auth:** NextAuth.js (credentials — single admin)
- **PDF:** jsPDF + html2canvas
- **OCR:** Tesseract.js (client-side ID extraction)

## Getting Started (Development)

### 1. Install dependencies

```bash
cd mobiletrack
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Generate `NEXTAUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with your admin credentials.

## Production Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for:

- Vercel, Docker, and VPS instructions
- MongoDB Atlas & Cloudinary setup
- Environment variable checklist
- Health checks and troubleshooting

Quick production commands:

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

Health endpoint: `GET /api/health`

## Features

- **Dashboard** — Stock stats, today's activity, monthly revenue, old stock alerts
- **Phones** — Inventory with search, filters, pagination; add purchase with seller KYC
- **Sell flow** — Mark in-stock phones sold with buyer KYC and receipt
- **Customers** — Unified buyer/seller records with ID images and verification
- **Transactions** — Filterable history with CSV export
- **Reports** — Profit analysis, monthly revenue chart, brand breakdown
- **ID Verification** — OCR auto-fill, format validation, staff verification checkbox
- **Receipts** — PDF download and WhatsApp share

## Project Structure

```
mobiletrack/
├── app/
│   ├── (auth)/login/
│   ├── (dashboard)/
│   └── api/
├── components/
├── lib/
├── models/
├── Dockerfile
├── vercel.json
└── DEPLOYMENT.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
