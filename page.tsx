import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [community, posts, courses, events] = await Promise.all([
    prisma.community.findFirst(),
    prisma.post.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
      include: { author: true },
    }),
    prisma.course.findMany({ take: 3, orderBy: { createdAt: "desc" } }),
    prisma.event.findMany({ take: 3, orderBy: { startsAt: "asc" } }),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-amber-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="chip bg-brand-100 text-brand-700 mb-5">
              <span>●</span> 1,248,301 members and growing
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight leading-[1.05]">
              A global community of <span className="text-brand-600">curious humans</span> learning together.
            </h1>
            <p className="mt-5 text-lg text-ink-900/70 max-w-xl">
              Stories, courses, and events for people who want to grow. Join free and meet members from 190+ countries.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary">Join the community — free</Link>
              <Link href="/courses" className="btn-ghost">Explore courses</Link>
            </div>
            <div className="mt-8 flex items-center gap-3 text-sm text-ink-900/60">
              <div className="flex -space-x-2">
                {[
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop",
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop",
                  "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=64&h=64&fit=crop",
                  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=64&h=64&fit=crop",
                ].map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="member" className="h-8 w-8 rounded-full border-2 border-white object-cover" />
                ))}
              </div>
              <span>Trusted by creators, builders & learners worldwide.</span>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-soft bg-ink-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="hero"
                src="https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=1200&h=1500&fit=crop"
                className="h-full w-full object-cover opacity-95"
              />
            </div>
            <div className="absolute -left-6 bottom-8 hidden md:block card p-4 w-64">
              <div className="text-xs text-ink-900/60">Live now</div>
              <div className="font-semibold mt-0.5">AMA with Narasaiah</div>
              <div className="text-xs text-ink-900/60 mt-1">432 members tuned in</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ["1.2M+", "Members"],
            ["190+", "Countries"],
            ["120+", "Courses & programs"],
            ["4.9/5", "Avg member rating"],
          ].map(([n, l]) => (
            <div key={l} className="card p-6 text-center">
              <div className="text-3xl font-black">{n}</div>
              <div className="text-sm text-ink-900/60 mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured community */}
      {community && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <SectionHeader kicker="Featured community" title={community.name} href="/community" />
          <div className="mt-6 card">
            <div className="grid md:grid-cols-5">
              <div className="md:col-span-3 aspect-video md:aspect-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={community.coverUrl || ""} alt={community.name} className="h-full w-full object-cover" />
              </div>
              <div className="md:col-span-2 p-8 flex flex-col justify-center">
                <div className="chip">{community.memberCount.toLocaleString()} members</div>
                <h3 className="mt-4 text-2xl font-black">{community.name}</h3>
                <p className="mt-2 text-ink-900/70">{community.tagline}</p>
                <p className="mt-2 text-sm text-ink-900/60">{community.about}</p>
                <div className="mt-6 flex gap-3">
                  <Link href="/signup" className="btn-primary">Join for free</Link>
                  <Link href="/community" className="btn-ghost">Learn more</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Feed preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <SectionHeader kicker="From the feed" title="Stories members are loving" href="/feed" />
        <div className="mt-6 grid md:grid-cols-3 gap-5">
          {posts.map((p) => (
            <div key={p.id} className="card">
              {p.mediaUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.mediaUrl} alt="" className="aspect-[4/3] w-full object-cover" />
              )}
              <div className="p-5">
                <h3 className="font-bold leading-snug">{p.title}</h3>
                <p className="mt-2 text-sm text-ink-900/70 line-clamp-2">{p.body}</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-ink-900/60">
                  {p.author.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.author.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                  )}
                  <span>{p.author.name}</span>
                  <span>•</span>
                  <span>{p.likes.toLocaleString()} ❤</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Courses preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <SectionHeader kicker="Programs" title="Courses to level up" href="/courses" />
        <div className="mt-6 grid md:grid-cols-3 gap-5">
          {courses.map((c) => (
            <Link href={`/courses/${c.slug}`} key={c.id} className="card group">
              {c.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.coverUrl} alt="" className="aspect-video w-full object-cover group-hover:scale-[1.02] transition" />
              )}
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="chip">{c.level}</span>
                  <span className="text-sm font-semibold text-brand-600">
                    {c.priceCents === 0 ? "Free" : `$${(c.priceCents / 100).toFixed(0)}`}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold">{c.title}</h3>
                <p className="mt-1 text-sm text-ink-900/70 line-clamp-2">{c.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Events preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <SectionHeader kicker="Calendar" title="Upcoming events" href="/events" />
        <div className="mt-6 grid md:grid-cols-3 gap-5">
          {events.map((e) => (
            <div key={e.id} className="card">
              {e.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.coverUrl} alt="" className="aspect-video w-full object-cover" />
              )}
              <div className="p-5">
                <div className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  {new Date(e.startsAt).toLocaleDateString(undefined, {
                    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
                  })}
                </div>
                <h3 className="mt-2 text-lg font-bold">{e.title}</h3>
                <p className="mt-1 text-sm text-ink-900/70 line-clamp-2">{e.description}</p>
                <div className="mt-3 text-xs text-ink-900/60">
                  {e.isOnline ? "Online" : "In person"} • {e.location}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-3xl bg-ink-900 text-white p-10 md:p-16 text-center overflow-hidden relative">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">
            Your people are waiting.
          </h2>
          <p className="mt-3 text-white/70 max-w-2xl mx-auto">
            Join 1.2M+ members who are learning, building, and showing up for each other every day.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/signup" className="btn-primary">Create a free account</Link>
            <Link href="/courses" className="btn-ghost bg-white/10 border-white/10 text-white hover:bg-white/15">
              Browse courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ kicker, title, href }: { kicker: string; title: string; href: string }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-brand-600">{kicker}</div>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight">{title}</h2>
      </div>
      <Link href={href} className="text-sm font-semibold hover:underline">See all →</Link>
    </div>
  );
}
