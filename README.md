# nas-clone

A full-stack, Nas.io–inspired community site built with **Next.js 14 (App Router) + TypeScript + Tailwind + Prisma (Postgres)**. Ships with auth, a content feed, courses/enrollments, and events/RSVPs.

Everything is populated with a placeholder creator named **Narasaiah** — swap in your own brand by editing `prisma/seed.ts` (or the pages directly).

---

## What's inside

- **Pages**: Home, Feed, Courses (list + detail), Events, Community, Signup, Login, Dashboard
- **Auth**: email + password, bcrypt hashing, JWT in an httpOnly cookie
- **API routes** (`/api/*`): `auth/signup`, `auth/login`, `auth/logout`, `auth/me`, `posts`, `courses`, `courses/[slug]`, `enrollments`, `events`, `rsvps`, `communities`
- **Database**: Postgres via Prisma, with `User`, `Community`, `Membership`, `Post`, `Course`, `Lesson`, `Enrollment`, `Event`, `RSVP`
- **Styling**: Tailwind + a small design system (`.btn`, `.card`, `.chip`, brand palette)

---

## Prerequisites

- Node.js **18.17+** (Next.js 14 requirement)
- npm (or pnpm/yarn)
- A running **PostgreSQL** instance you can connect to

If you don't have Postgres locally, the easiest option is Docker:

```bash
docker run --name nas-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
```

Then create the DB:

```bash
docker exec -it nas-pg psql -U postgres -c "CREATE DATABASE nasclone;"
```

---

## Setup

```bash
# 1. Install deps
npm install

# 2. Copy env template and edit if needed
cp .env.example .env
#   - set DATABASE_URL to point at your Postgres
#   - set JWT_SECRET to a long random string

# 3. Create the schema and tables
npx prisma migrate dev --name init

# 4. Seed demo data (users, community, posts, courses, events)
npm run db:seed

# 5. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo logins

| Role    | Email                   | Password      |
| ------- | ----------------------- | ------------- |
| Creator | narasaiah@example.com   | password123   |
| Member  | member@example.com      | password123   |

---

## Useful scripts

```bash
npm run dev           # next dev
npm run build         # production build
npm run start         # run built app
npm run db:generate   # prisma generate
npm run db:migrate    # prisma migrate dev
npm run db:push       # push schema without a migration (quick dev)
npm run db:seed       # run prisma/seed.ts
npm run db:reset      # wipe db + re-run migrations + seed
```

---

## Project layout

```
nas-clone/
├─ prisma/
│  ├─ schema.prisma        # data model
│  └─ seed.ts              # placeholder content for Narasaiah
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx        # navbar + footer shell
│  │  ├─ page.tsx          # landing page
│  │  ├─ globals.css
│  │  ├─ feed/page.tsx
│  │  ├─ courses/
│  │  │  ├─ page.tsx
│  │  │  └─ [slug]/page.tsx + EnrollButton.tsx
│  │  ├─ events/page.tsx + RsvpButton.tsx
│  │  ├─ community/page.tsx
│  │  ├─ login/page.tsx
│  │  ├─ signup/page.tsx + AuthForm.tsx
│  │  ├─ dashboard/page.tsx
│  │  └─ api/
│  │     ├─ auth/{signup,login,logout,me}/route.ts
│  │     ├─ posts/route.ts
│  │     ├─ courses/{route.ts, [slug]/route.ts}
│  │     ├─ enrollments/route.ts
│  │     ├─ events/route.ts
│  │     ├─ rsvps/route.ts
│  │     └─ communities/route.ts
│  ├─ components/
│  │  ├─ Navbar.tsx
│  │  ├─ Footer.tsx
│  │  └─ LogoutButton.tsx
│  └─ lib/
│     ├─ prisma.ts         # shared Prisma client
│     └─ auth.ts           # JWT + cookie session helpers
├─ tailwind.config.ts
├─ next.config.js
├─ tsconfig.json
├─ package.json
├─ .env.example
└─ .gitignore
```

---

## How to customize

- **Brand name / copy**: edit `prisma/seed.ts` (the `Narasaiah` user and `narasaiah-world` community), plus the hero copy in `src/app/page.tsx`.
- **Colors**: the brand palette lives in `tailwind.config.ts` under `colors.brand`.
- **Logo**: the "N" pill in `Navbar.tsx` and `Footer.tsx`.
- **Images**: swap the Unsplash URLs in `seed.ts` and `page.tsx`.

---

## Notes / next steps

- Payments for paid courses aren't wired up — `priceCents` exists on `Course`, so plug in Stripe Checkout in `/api/enrollments` before creating the enrollment when `priceCents > 0`.
- Middleware-level auth isn't enforced on the API routes themselves (each route checks the session where needed). Add a `middleware.ts` if you want to gate `/dashboard` and friends at the edge.
- The home page reads directly from Prisma with `export const dynamic = "force-dynamic"` — swap in `revalidate` or client-side fetching for caching/ISR as you grow.
- Email verification, password reset, OAuth, and image uploads are all intentionally left out to keep the starter small.
