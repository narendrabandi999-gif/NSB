-- =========================================================================
-- nas-clone: one-shot database setup for Neon (or any Postgres)
--
-- HOW TO USE:
--   1. Open https://console.neon.tech -> your project -> "SQL Editor" (left nav)
--   2. Paste this entire file into the editor
--   3. Click "Run"
--   4. You should see "Success" and no red errors.
--
-- What this does: creates all tables Prisma expects, plus seeds demo data
-- (community, 2 users, posts, courses, events) so the live site has content.
--
-- Demo logins after this runs:
--   narasaiah@example.com / password123   (creator)
--   member@example.com    / password123   (member)
-- =========================================================================

-- Clean slate (safe to re-run)
DROP TABLE IF EXISTS "RSVP"        CASCADE;
DROP TABLE IF EXISTS "Enrollment"  CASCADE;
DROP TABLE IF EXISTS "Lesson"      CASCADE;
DROP TABLE IF EXISTS "Course"      CASCADE;
DROP TABLE IF EXISTS "Event"       CASCADE;
DROP TABLE IF EXISTS "Post"        CASCADE;
DROP TABLE IF EXISTS "Membership"  CASCADE;
DROP TABLE IF EXISTS "Community"   CASCADE;
DROP TABLE IF EXISTS "User"        CASCADE;
DROP TABLE IF EXISTS "_prisma_migrations" CASCADE;
DROP TYPE  IF EXISTS "Role"        CASCADE;

-- Prisma's tracking table (lets `prisma migrate deploy` know the DB is up-to-date)
CREATE TABLE "_prisma_migrations" (
  "id"                   VARCHAR(36) PRIMARY KEY,
  "checksum"             VARCHAR(64) NOT NULL,
  "finished_at"          TIMESTAMPTZ,
  "migration_name"       VARCHAR(255) NOT NULL,
  "logs"                 TEXT,
  "rolled_back_at"       TIMESTAMPTZ,
  "started_at"           TIMESTAMPTZ NOT NULL DEFAULT now(),
  "applied_steps_count"  INTEGER NOT NULL DEFAULT 0
);

-- Role enum
CREATE TYPE "Role" AS ENUM ('MEMBER', 'CREATOR', 'ADMIN');

-- User
CREATE TABLE "User" (
  "id"        TEXT PRIMARY KEY,
  "email"     TEXT NOT NULL UNIQUE,
  "name"      TEXT NOT NULL,
  "password"  TEXT NOT NULL,
  "avatarUrl" TEXT,
  "bio"       TEXT,
  "role"      "Role" NOT NULL DEFAULT 'MEMBER',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Community
CREATE TABLE "Community" (
  "id"          TEXT PRIMARY KEY,
  "slug"        TEXT NOT NULL UNIQUE,
  "name"        TEXT NOT NULL,
  "tagline"     TEXT NOT NULL,
  "coverUrl"    TEXT,
  "about"       TEXT,
  "memberCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Membership
CREATE TABLE "Membership" (
  "id"          TEXT PRIMARY KEY,
  "userId"      TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "communityId" TEXT NOT NULL REFERENCES "Community"("id") ON DELETE CASCADE,
  "joinedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("userId", "communityId")
);

-- Post
CREATE TABLE "Post" (
  "id"          TEXT PRIMARY KEY,
  "title"       TEXT NOT NULL,
  "body"        TEXT NOT NULL,
  "mediaUrl"    TEXT,
  "mediaType"   TEXT,
  "authorId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "communityId" TEXT REFERENCES "Community"("id") ON DELETE SET NULL,
  "likes"       INTEGER NOT NULL DEFAULT 0,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Course
CREATE TABLE "Course" (
  "id"          TEXT PRIMARY KEY,
  "slug"        TEXT NOT NULL UNIQUE,
  "title"       TEXT NOT NULL,
  "summary"     TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "coverUrl"    TEXT,
  "priceCents"  INTEGER NOT NULL DEFAULT 0,
  "level"       TEXT NOT NULL DEFAULT 'Beginner',
  "creatorId"   TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "communityId" TEXT REFERENCES "Community"("id"),
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Lesson
CREATE TABLE "Lesson" (
  "id"        TEXT PRIMARY KEY,
  "courseId"  TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE,
  "title"     TEXT NOT NULL,
  "content"   TEXT NOT NULL,
  "videoUrl"  TEXT,
  "order"     INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Enrollment
CREATE TABLE "Enrollment" (
  "id"         TEXT PRIMARY KEY,
  "userId"     TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "courseId"   TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE,
  "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("userId", "courseId")
);

-- Event
CREATE TABLE "Event" (
  "id"          TEXT PRIMARY KEY,
  "title"       TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "startsAt"    TIMESTAMP(3) NOT NULL,
  "endsAt"      TIMESTAMP(3),
  "location"    TEXT,
  "isOnline"    BOOLEAN NOT NULL DEFAULT TRUE,
  "coverUrl"    TEXT,
  "communityId" TEXT REFERENCES "Community"("id"),
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RSVP
CREATE TABLE "RSVP" (
  "id"        TEXT PRIMARY KEY,
  "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "eventId"   TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE,
  "status"    TEXT NOT NULL DEFAULT 'going',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("userId", "eventId")
);

-- =========================================================================
-- Seed data  (placeholder "Narasaiah" content)
-- bcrypt hash below is for the password "password123"
-- =========================================================================

INSERT INTO "User" ("id","email","name","password","avatarUrl","bio","role") VALUES
  ('u_nar', 'narasaiah@example.com', 'Narasaiah',
   '$2b$10$ZU7Q36EdusjrQEj4ep0sDedjXCDRWWvrIOO6ZWrkuRvvq4GT7BgT2',
   'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
   'Creator, storyteller, and community builder sharing 1-minute ideas that make life better.',
   'CREATOR'),
  ('u_mem', 'member@example.com', 'Demo Member',
   '$2b$10$ZU7Q36EdusjrQEj4ep0sDedjXCDRWWvrIOO6ZWrkuRvvq4GT7BgT2',
   'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
   NULL,
   'MEMBER');

INSERT INTO "Community" ("id","slug","name","tagline","coverUrl","about","memberCount") VALUES
  ('c_main', 'narasaiah-world', 'Narasaiah World',
   'A global community of curious humans learning together.',
   'https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=1600&h=900&fit=crop',
   'We make 1-minute videos, run programs, and host events for people who want to grow. Join 1M+ members worldwide.',
   1248301);

INSERT INTO "Membership" ("id","userId","communityId") VALUES
  ('mem_1', 'u_nar', 'c_main'),
  ('mem_2', 'u_mem', 'c_main');

INSERT INTO "Post" ("id","title","body","mediaUrl","mediaType","authorId","communityId","likes") VALUES
  ('p_1', 'This tiny habit changed my life',
   'A 2-minute morning routine that 10x''d my focus. Watch the video and try it for 7 days.',
   'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=800&fit=crop',
   'image', 'u_nar', 'c_main', 1842),
  ('p_2', 'I visited 64 countries. Here''s what they taught me.',
   'Lessons on kindness, resilience, and the power of shared stories.',
   'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=800&fit=crop',
   'image', 'u_nar', 'c_main', 2210),
  ('p_3', 'Why 1-minute videos work',
   'Attention is the new currency. Here''s the structure I use to tell a full story in 60 seconds.',
   'https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=1200&h=800&fit=crop',
   'image', 'u_nar', 'c_main', 987),
  ('p_4', 'Meet 5 members doing incredible things',
   'From a teacher in Kenya to a founder in Brazil — our community is on fire.',
   'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&h=800&fit=crop',
   'image', 'u_nar', 'c_main', 1355);

INSERT INTO "Course" ("id","slug","title","summary","description","coverUrl","priceCents","level","creatorId","communityId") VALUES
  ('co_1', 'creator-academy', 'Creator Academy',
   'Build an audience from zero in 8 weeks.',
   'A practical, no-fluff program covering storytelling, short-form video, distribution, and community-building. Includes live calls, assignments, and a private cohort.',
   'https://images.unsplash.com/photo-1460574283810-2aab119d8511?w=1200&h=800&fit=crop',
   19900, 'All levels', 'u_nar', 'c_main'),
  ('co_2', 'storytelling-masterclass', 'Storytelling Masterclass',
   'The frameworks behind stories people can''t stop watching.',
   'Deep dive into narrative structure, editing rhythm, and emotional beats — with case studies from top creators.',
   'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&h=800&fit=crop',
   9900, 'Intermediate', 'u_nar', 'c_main'),
  ('co_3', 'build-in-public', 'Build in Public',
   'Turn your journey into an audience.',
   'Document > create. Learn how sharing the messy middle grows trust, distribution, and opportunity.',
   'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=800&fit=crop',
   0, 'Beginner', 'u_nar', 'c_main');

INSERT INTO "Lesson" ("id","courseId","title","content","order") VALUES
  ('l_1', 'co_1', 'Find your story',                  'Your unique POV is your moat.',            1),
  ('l_2', 'co_1', 'The 60-second script',             'Hook, build, payoff.',                     2),
  ('l_3', 'co_1', 'Shoot like a pro with your phone', 'Light, sound, frame.',                     3),
  ('l_4', 'co_1', 'Post, learn, repeat',              'Consistency > perfection.',                4),
  ('l_5', 'co_2', 'The 3-act video',                  'Setup, conflict, resolution.',             1),
  ('l_6', 'co_2', 'Cutting for feeling',              'Edit to the emotion, not the words.',      2),
  ('l_7', 'co_3', 'Why build in public',              'The compounding effect of consistency.',   1);

INSERT INTO "Event" ("id","title","description","startsAt","endsAt","isOnline","location","coverUrl","communityId") VALUES
  ('e_1', 'Live AMA with Narasaiah',
   'Ask anything — creating, community, and what''s next.',
   CURRENT_TIMESTAMP + INTERVAL '3 days', CURRENT_TIMESTAMP + INTERVAL '3 days 1 hour',
   TRUE, 'Zoom',
   'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&fit=crop',
   'c_main'),
  ('e_2', 'Creator Meetup — New York',
   'An evening of stories, coffee, and collabs.',
   CURRENT_TIMESTAMP + INTERVAL '10 days', CURRENT_TIMESTAMP + INTERVAL '10 days 3 hours',
   FALSE, 'Brooklyn, NYC',
   'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&h=800&fit=crop',
   'c_main'),
  ('e_3', 'Workshop: Your First 1-min Video',
   'We build a video together, live.',
   CURRENT_TIMESTAMP + INTERVAL '17 days', CURRENT_TIMESTAMP + INTERVAL '17 days 2 hours',
   TRUE, 'Zoom',
   'https://images.unsplash.com/photo-1515169067868-5387ec356754?w=1200&h=800&fit=crop',
   'c_main');

-- =========================================================================
-- Done. Your DB is ready. Now go to Vercel and deploy.
-- =========================================================================
