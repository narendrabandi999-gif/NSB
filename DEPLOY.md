# Deploy nas-clone to the web

The simplest, free, production-ready path:

**Vercel** (hosts the Next.js app) + **Neon** (serverless Postgres) + **GitHub** (source).

Below is a step-by-step. Total time: ~15 minutes.

---

## 1. Push the project to GitHub

From inside the `nas-clone/` folder:

```bash
git init
git add .
git commit -m "Initial commit"
```

Create an empty repo on GitHub (e.g. `nas-clone`), then:

```bash
git branch -M main
git remote add origin https://github.com/<your-username>/nas-clone.git
git push -u origin main
```

> `.env` is already git-ignored so your secrets won't be pushed.

---

## 2. Create a Postgres database (Neon, free)

1. Go to [neon.tech](https://neon.tech) and sign up.
2. Click **Create project** → pick a region close to your Vercel region (default is fine).
3. On the project dashboard, copy the **Connection string** under "Connection Details". It looks like:
   ```
   postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require
   ```
4. Keep this tab open — you'll paste it into Vercel in the next step.

> Alternatives that work identically: **Supabase**, **Railway Postgres**, **Render Postgres**, **Aiven**. Any Postgres with a connection string works.

---

## 3. Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and **Import** your `nas-clone` GitHub repo.
2. Vercel auto-detects Next.js — leave the defaults.
3. Expand **Environment Variables** and add two:

   | Name           | Value                                                               |
   | -------------- | ------------------------------------------------------------------- |
   | `DATABASE_URL` | the Neon connection string from step 2                              |
   | `JWT_SECRET`   | a long random string (e.g. `openssl rand -hex 48` or any 48+ chars) |

4. Click **Deploy**. First build takes ~2 min. Vercel's build will run `prisma generate && next build` — this is already configured in `package.json`.

When it finishes you'll get a URL like `https://nas-clone-xxxx.vercel.app`. The site will load, but database tables don't exist yet — do step 4.

---

## 4. Run migrations + seed against production DB

Migrations create the tables in Neon. Do this **once** from your local machine, pointed at the Neon URL:

```bash
# In your terminal, in the nas-clone/ folder:

# Temporarily export the production DATABASE_URL:
export DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require"

# Create tables:
npx prisma migrate deploy

# Seed the placeholder Narasaiah content (optional but recommended for first deploy):
npm run db:seed
```

> Windows PowerShell equivalent:
> ```powershell
> $env:DATABASE_URL="postgresql://..."
> npx prisma migrate deploy
> npm run db:seed
> ```

Refresh your Vercel URL — the site is now live with data.

**Demo logins** (from the seed):
- `narasaiah@example.com` / `password123`
- `member@example.com` / `password123`

---

## 5. (Recommended) Change the demo passwords

The seeded users are fine for a demo, but change their passwords before sharing the URL publicly — or delete them from the Neon dashboard's SQL editor:

```sql
DELETE FROM "User" WHERE email IN ('narasaiah@example.com','member@example.com');
```

---

## Future deploys

Any `git push` to `main` auto-deploys. New migrations: commit the files under `prisma/migrations/`, then after Vercel builds, run `npx prisma migrate deploy` locally against the prod URL (or add it to a CI step).

---

## Alternative: one-platform deploy with Railway

If you'd rather have app + DB in one place:

1. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
2. Add a **Postgres** plugin to the project. Railway auto-injects `DATABASE_URL`.
3. Add `JWT_SECRET` as a variable.
4. In project settings, set the build command to `npm run build` (default) and start command to `npm run start`.
5. Once deployed, use Railway's shell or your local terminal (with the `DATABASE_URL` from Railway) to run `npx prisma migrate deploy && npm run db:seed`.

Railway isn't free after a trial but it's very low friction.

---

## Common gotchas

- **Build fails with "Cannot find module '.prisma/client'"** — fixed by the `postinstall: prisma generate` already in `package.json`. If you forked an older copy, add it.
- **Login works locally but returns 500 in prod** — `JWT_SECRET` isn't set in Vercel's env vars. Add it and redeploy.
- **`P1001` / can't reach database** — Neon connection string must include `?sslmode=require`. The one they give you already does.
- **Seed hangs on Vercel** — don't run seed during build. Run it once from your local machine against the production `DATABASE_URL`, as shown in step 4.
- **Custom domain** — in Vercel → project → **Settings → Domains**, add your domain and follow the DNS instructions.
