import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import QuizRunner from "@/components/QuizRunner";
import { ArrowLeft, HelpCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentQuizPage({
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
      quizzes: {
        include: {
          questions: true,
          attempts: {
            where: { studentId: user.id },
            orderBy: { attemptedAt: "desc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  const quiz = course.quizzes[0];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href={`/student/courses/${course.id}`}
        className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
        <span>Course Viewer</span>
      </Link>

      {!quiz ? (
        <div className="bg-zinc-900/30 p-12 text-center rounded-xl border border-dashed border-white/10">
          <HelpCircle className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
          <h2 className="text-xs font-semibold text-zinc-200">No Assessment Published</h2>
          <p className="text-xs text-zinc-500 mt-1">
            The instructor has not attached a quiz for this course.
          </p>
        </div>
      ) : (
        <QuizRunner
          quizId={quiz.id}
          courseId={course.id}
          title={quiz.title}
          passingScore={quiz.passingScore}
          questions={quiz.questions}
          previousAttempt={quiz.attempts[0] || null}
        />
      )}
    </div>
  );
}
