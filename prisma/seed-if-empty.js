const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    console.log("Database already has users (" + userCount + "); skipping initial seed.");
    return;
  }

  console.log("Seeding initial LMS data into PostgreSQL...");
  const passwordHash = await bcrypt.hash("password123", 10);

  const instructor = await prisma.user.create({
    data: {
      name: "Prof. Arvind Sharma",
      email: "instructor@college.edu",
      passwordHash,
      role: "INSTRUCTOR",
    },
  });

  const student = await prisma.user.create({
    data: {
      name: "Vinay S.",
      email: "student@college.edu",
      passwordHash,
      role: "STUDENT",
    },
  });

  const course = await prisma.course.create({
    data: {
      title: "Full-Stack Web Architecture with Next.js",
      description:
        "Comprehensive hands-on course covering Next.js App Router, Server & Client Components, Prisma ORM, and cloud deployment.",
      category: "Web Development",
      thumbnail:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
      instructorId: instructor.id,
      lessons: {
        create: [
          {
            title: "Lesson 1: Next.js App Router & TypeScript",
            videoUrl: "https://www.youtube.com/embed/Sklc_fQBmcs",
            content:
              "Exploration of App Router architecture, file conventions, nested layouts, and TypeScript interfaces.",
            resourceUrl: "https://nextjs.org/docs/app",
            order: 1,
          },
          {
            title: "Lesson 2: Server Components & Client Hydration",
            videoUrl: "https://www.youtube.com/embed/Tn6-PIqc4UM",
            content:
              "Understanding the 'use client' boundary, hydration lifecycle, and server-side data fetching.",
            resourceUrl: "https://react.dev",
            order: 2,
          },
          {
            title: "Lesson 3: Database Architecture with Prisma ORM",
            videoUrl: "https://www.youtube.com/embed/rLRIB6AF2Dg",
            content:
              "Relational schema modeling in Prisma, automated migrations, and type-safe query execution.",
            resourceUrl: "https://www.prisma.io/docs",
            order: 3,
          },
        ],
      },
      assignments: {
        create: [
          {
            title: "Task 1: Server Component Dashboard Implementation",
            instructions:
              "Implement a responsive Next.js Server Component that fetches data and displays metrics. Submit your source archive or PDF report.",
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            maxPoints: 100,
          },
        ],
      },
      quizzes: {
        create: [
          {
            title: "Course Assessment: Next.js & Web Architecture",
            passingScore: 75,
            questions: {
              create: [
                {
                  questionText: "Which directory houses the route hierarchy in modern Next.js applications?",
                  optionsJson: JSON.stringify(["pages", "app", "routes", "controllers"]),
                  correctIndex: 1,
                },
                {
                  questionText: "Which directive marks a React component as an interactive Client Component?",
                  optionsJson: JSON.stringify(["'use server'", "'use client'", "'client side'", "'export client'"]),
                  correctIndex: 1,
                },
                {
                  questionText: "Which library provides type-safe database queries and migrations in this application?",
                  optionsJson: JSON.stringify(["Mongoose", "Prisma ORM", "TypeORM", "Sequelize"]),
                  correctIndex: 1,
                },
                {
                  questionText: "Where does Next.js Edge Middleware execute to intercept incoming requests?",
                  optionsJson: JSON.stringify([
                    "In client local storage",
                    "At the edge before request completion",
                    "Inside database triggers",
                    "Inside useEffect",
                  ]),
                  correctIndex: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.enrollment.create({
    data: {
      studentId: student.id,
      courseId: course.id,
    },
  });

  console.log("Initial PostgreSQL seed completed.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
