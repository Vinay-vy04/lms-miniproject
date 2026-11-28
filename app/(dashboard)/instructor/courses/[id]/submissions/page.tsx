import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import InstructorGradeTable from "@/components/InstructorGradeTable";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CourseSubmissionsPage({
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
      assignments: {
        include: {
          submissions: {
            include: {
              student: { select: { id: true, name: true, email: true } },
              assignment: { select: { id: true, title: true, maxPoints: true } },
            },
            orderBy: { submittedAt: "desc" },
          },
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

  const allSubmissions = course.assignments.flatMap((a) => a.submissions);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        href="/instructor/dashboard"
        className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
        <span>Faculty Dashboard</span>
      </Link>

      <div className="pb-3 border-b border-white/[0.08]">
        <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
          Submission Review Portal
        </span>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 mt-1">{course.title}</h1>
      </div>

      <InstructorGradeTable submissions={allSubmissions} />
    </div>
  );
}
