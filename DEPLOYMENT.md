# MobileTrack — Production Deployment Guide

## Pre-deployment checklist

- [ ] All variables in `.env.example` are set on your host (never commit `.env.local`)
- [ ] `NEXTAUTH_SECRET` is at least 32 random characters (`openssl rand -base64 32`)
- [ ] `NEXTAUTH_URL` matches your **exact** production URL (including `https://`)
- [ ] `ADMIN_PASSWORD` is strong (12+ characters, not the example value)
- [ ] MongoDB Atlas **Network Access** allows your host (Vercel: `0.0.0.0/0` or Vercel IP ranges)
- [ ] MongoDB user has read/write on the `mobiletrack` database
- [ ] Cloudinary account is on a plan that fits your upload volume

## Verify locally before deploy

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

Health check: `GET /api/health` should return `{ "status": "healthy" }`.

---

## Option A: Vercel (recommended for Next.js)

1. Push the repo to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com) — root directory: `mobiletrack`.
3. **Environment variables** — add every key from `.env.example` for **Production** (and Preview if needed).
4. Deploy. Vercel sets `NODE_ENV=production` automatically.
5. After first deploy, open `https://your-domain.com/api/health` to confirm DB connectivity.

**Important:** Set `NEXTAUTH_URL` to `https://your-production-domain.com` (no trailing slash).

---

## Option B: Docker

```bash
docker build -t mobiletrack .
docker run -p 3000:3000 --env-file .env.local mobiletrack
```

The image uses Next.js `standalone` output and exposes port `3000` with a health check on `/api/health`.

For production, pass env vars via your orchestrator (Kubernetes secrets, AWS ECS task def, etc.) — do not bake secrets into the image.

---

## Option C: VPS (Node.js)

```bash
npm ci
npm run build
NODE_ENV=production npm start
```

Use **PM2** or **systemd** to keep the process running:

```bash
pm2 start npm --name mobiletrack -- start
pm2 save
```

Put **Nginx** or **Caddy** in front with HTTPS (Let's Encrypt). Proxy to `http://127.0.0.1:3000`.

---

## MongoDB Atlas

1. Create a cluster (M0 free tier is fine to start).
2. Database Access → create user with `readWrite` on `mobiletrack`.
3. Network Access → add deployment IPs.
4. Connect → copy connection string into `MONGODB_URI`.

---

## Cloudinary

1. Dashboard → copy Cloud name, API Key, API Secret.
2. Optional: create an upload preset restricted to images if you extend uploads later.

---

## Security notes

- All dashboard and API routes (except `/api/health` and `/api/auth/*`) require a valid session.
- Uploads are limited to **5 MB**, images only (JPEG/PNG/WebP).
- API errors in production return generic messages (no stack traces to clients).
- Security headers (HSTS, X-Frame-Options, etc.) are set via `next.config.mjs`.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `Invalid environment configuration` on start | Missing or invalid env var; compare with `.env.example` |
| Login works locally, fails in production | `NEXTAUTH_URL` must match production URL exactly |
| `database: unavailable` on `/api/health` | Check MongoDB URI, IP whitelist, credentials |
| Images not uploading | Verify Cloudinary keys; check file size & type |
| Build fails on Vercel | Add all env vars in project settings before build |

---

## Post-deploy

1. Sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Add a test phone and customer to confirm DB + Cloudinary.
3. Monitor `/api/health` from your uptime tool (UptimeRobot, Better Stack, etc.).
