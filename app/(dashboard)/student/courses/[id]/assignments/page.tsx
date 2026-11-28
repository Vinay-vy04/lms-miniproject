import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AssignmentSubmitForm from "@/components/AssignmentSubmitForm";

export const dynamic = "force-dynamic";

export default async function StudentAssignmentsPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "STUDENT") {
    redirect("/login");
  }

  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: {
      assignments: {
        include: {
          submissions: {
            where: { studentId: user.id },
          },
        },
        orderBy: { dueDate: "asc" },
      },
    },
  });

  if (!course) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href={`/student/courses/${course.id}`}
        className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
        <span>Course Viewer</span>
      </Link>

      <div className="pb-4 border-b border-white/[0.08]">
        <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
          Assignment Submissions
        </span>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 mt-1">{course.title}</h1>
      </div>

      <AssignmentSubmitForm assignments={course.assignments} />
    </div>
  );
}
