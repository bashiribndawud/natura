# NATURA

Natural products e-commerce storefront with guest checkout, bank-transfer payments, admin dashboard, Supabase Postgres, and Cloudinary image uploads.

## Local development

```bash
npm install
cp .env.example .env
# Fill Supabase, Cloudinary, SESSION_SECRET, and ADMIN_* values in .env
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and admin at [/admin/login](http://localhost:3000/admin/login).

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Add the environment variables below (Production + Preview).
4. Deploy.
5. Migrations/seed are already applied to Supabase; you do not need to run them on Vercel.

### Required environment variables

| Name | Notes |
| --- | --- |
| `DATABASE_URL` | Supabase **transaction** pooler URI (port `6543`, with `?pgbouncer=true`) — required at runtime |
| `DIRECT_URL` | Supabase **session** pooler URI (port `5432`) — recommended; used by Prisma CLI |
| `SESSION_SECRET` | Random string, at least 32 characters |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `IMAGE_STORAGE` | `cloudinary` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `ADMIN_EMAIL` | Only needed if you re-seed |
| `ADMIN_PASSWORD` | Only needed if you re-seed |
| `WHATSAPP_PROVIDER` | `mock` until WhatsApp Cloud API is configured |

Optional: `DB_RETRY_*`, store seed vars, WhatsApp Cloud API vars — see `.env.example`.

### Build settings

Vercel auto-detects Next.js. No custom build command is required.
`postinstall` runs `prisma generate`.
