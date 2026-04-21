import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Wipe in dependency order
  await prisma.rSVP.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.course.deleteMany();
  await prisma.event.deleteMany();
  await prisma.post.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.community.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const narasaiah = await prisma.user.create({
    data: {
      email: "narasaiah@example.com",
      name: "Narasaiah",
      password: passwordHash,
      role: Role.CREATOR,
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
      bio: "Creator, storyteller, and community builder sharing 1-minute ideas that make life better.",
    },
  });

  const member = await prisma.user.create({
    data: {
      email: "member@example.com",
      name: "Demo Member",
      password: passwordHash,
      role: Role.MEMBER,
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
    },
  });

  const community = await prisma.community.create({
    data: {
      slug: "narasaiah-world",
      name: "Narasaiah World",
      tagline: "A global community of curious humans learning together.",
      coverUrl:
        "https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=1600&h=900&fit=crop",
      about:
        "We make 1-minute videos, run programs, and host events for people who want to grow. Join 1M+ members worldwide.",
      memberCount: 1248301,
    },
  });

  await prisma.membership.createMany({
    data: [
      { userId: narasaiah.id, communityId: community.id },
      { userId: member.id, communityId: community.id },
    ],
  });

  // Posts (content feed)
  const posts = [
    {
      title: "This tiny habit changed my life",
      body: "A 2-minute morning routine that 10x'd my focus. Watch the video and try it for 7 days.",
      mediaUrl:
        "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=800&fit=crop",
      mediaType: "image",
    },
    {
      title: "I visited 64 countries. Here's what they taught me.",
      body: "Lessons on kindness, resilience, and the power of shared stories.",
      mediaUrl:
        "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=800&fit=crop",
      mediaType: "image",
    },
    {
      title: "Why 1-minute videos work",
      body: "Attention is the new currency. Here's the structure I use to tell a full story in 60 seconds.",
      mediaUrl:
        "https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=1200&h=800&fit=crop",
      mediaType: "image",
    },
    {
      title: "Meet 5 members doing incredible things",
      body: "From a teacher in Kenya to a founder in Brazil — our community is on fire.",
      mediaUrl:
        "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&h=800&fit=crop",
      mediaType: "image",
    },
  ];

  for (const p of posts) {
    await prisma.post.create({
      data: {
        ...p,
        authorId: narasaiah.id,
        communityId: community.id,
        likes: Math.floor(Math.random() * 2500) + 200,
      },
    });
  }

  // Courses
  const courseData = [
    {
      slug: "creator-academy",
      title: "Creator Academy",
      summary: "Build an audience from zero in 8 weeks.",
      description:
        "A practical, no-fluff program covering storytelling, short-form video, distribution, and community-building. Includes live calls, assignments, and a private cohort.",
      coverUrl:
        "https://images.unsplash.com/photo-1460574283810-2aab119d8511?w=1200&h=800&fit=crop",
      priceCents: 19900,
      level: "All levels",
      lessons: [
        { title: "Find your story", content: "Your unique POV is your moat.", order: 1 },
        { title: "The 60-second script", content: "Hook, build, payoff.", order: 2 },
        { title: "Shoot like a pro with your phone", content: "Light, sound, frame.", order: 3 },
        { title: "Post, learn, repeat", content: "Consistency > perfection.", order: 4 },
      ],
    },
    {
      slug: "storytelling-masterclass",
      title: "Storytelling Masterclass",
      summary: "The frameworks behind stories people can't stop watching.",
      description:
        "Deep dive into narrative structure, editing rhythm, and emotional beats — with case studies from top creators.",
      coverUrl:
        "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&h=800&fit=crop",
      priceCents: 9900,
      level: "Intermediate",
      lessons: [
        { title: "The 3-act video", content: "Setup, conflict, resolution.", order: 1 },
        { title: "Cutting for feeling", content: "Edit to the emotion, not the words.", order: 2 },
      ],
    },
    {
      slug: "build-in-public",
      title: "Build in Public",
      summary: "Turn your journey into an audience.",
      description:
        "Document > create. Learn how sharing the messy middle grows trust, distribution, and opportunity.",
      coverUrl:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=800&fit=crop",
      priceCents: 0,
      level: "Beginner",
      lessons: [
        { title: "Why build in public", content: "The compounding effect of consistency.", order: 1 },
      ],
    },
  ];

  for (const c of courseData) {
    const { lessons, ...rest } = c;
    const course = await prisma.course.create({
      data: {
        ...rest,
        creatorId: narasaiah.id,
        communityId: community.id,
      },
    });
    for (const l of lessons) {
      await prisma.lesson.create({
        data: { ...l, courseId: course.id },
      });
    }
  }

  // Events
  const now = new Date();
  const addDays = (d: number) => {
    const x = new Date(now);
    x.setDate(x.getDate() + d);
    return x;
  };
  const events = [
    {
      title: "Live AMA with Narasaiah",
      description: "Ask anything — creating, community, and what's next.",
      startsAt: addDays(3),
      endsAt: addDays(3),
      isOnline: true,
      location: "Zoom",
      coverUrl:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&fit=crop",
    },
    {
      title: "Creator Meetup — New York",
      description: "An evening of stories, coffee, and collabs.",
      startsAt: addDays(10),
      endsAt: addDays(10),
      isOnline: false,
      location: "Brooklyn, NYC",
      coverUrl:
        "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&h=800&fit=crop",
    },
    {
      title: "Workshop: Your First 1-min Video",
      description: "We build a video together, live.",
      startsAt: addDays(17),
      endsAt: addDays(17),
      isOnline: true,
      location: "Zoom",
      coverUrl:
        "https://images.unsplash.com/photo-1515169067868-5387ec356754?w=1200&h=800&fit=crop",
    },
  ];

  for (const e of events) {
    await prisma.event.create({ data: { ...e, communityId: community.id } });
  }

  console.log("Seed complete.");
  console.log("Login as: narasaiah@example.com / password123");
  console.log("Or:       member@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
