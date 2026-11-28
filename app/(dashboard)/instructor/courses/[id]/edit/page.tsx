import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import InstructorCourseManager from "@/components/InstructorCourseManager";
import { ArrowLeft, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditCoursePage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "INSTRUCTOR") {
    redirect("/login");
  }

  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: {
      lessons: { orderBy: { order: "asc" } },
      assignments: { orderBy: { dueDate: "asc" } },
      quizzes: {
        include: {
          questions: true,
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  if (course.instructorId !== user.id) {
    redirect("/instructor/dashboard");
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <Link
          href="/instructor/dashboard"
          className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
          <span>Faculty Dashboard</span>
        </Link>

        <Link
          href={`/student/courses/${course.id}`}
          target="_blank"
          className="inline-flex items-center text-xs font-mono text-indigo-400 hover:text-indigo-300 space-x-1"
        >
          <span>Student View</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      <div>
        <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
          {course.category}
        </span>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 mt-1">{course.title}</h1>
        <p className="text-xs text-zinc-400 mt-0.5">{course.description}</p>
      </div>

      <InstructorCourseManager course={course} />
    </div>
  );
}
