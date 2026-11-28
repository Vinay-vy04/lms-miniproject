import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import VideoPlayer from "@/components/VideoPlayer";
import EnrollButton from "@/components/EnrollButton";
import {
  BookOpen,
  Video,
  FileText,
  Award,
  Download,
  CheckCircle,
  ArrowLeft,
  Play,
  Shield,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentCourseView({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { lesson?: string };
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/login?redirect=/student/courses/${params.id}`);
  }

  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: {
      instructor: { select: { name: true, email: true } },
      lessons: { orderBy: { order: "asc" } },
      assignments: {
        include: {
          submissions: {
            where: { studentId: user.id },
          },
        },
      },
      quizzes: {
        include: {
          attempts: {
            where: { studentId: user.id },
            orderBy: { attemptedAt: "desc" },
            take: 1,
          },
        },
      },
      enrollments: {
        where: { studentId: user.id },
      },
    },
  });

  if (!course) {
    notFound();
  }

  const isInstructor = user.role === "INSTRUCTOR";
  const isEnrolled = course.enrollments.length > 0;

  const activeLessonIndex = searchParams.lesson
    ? parseInt(searchParams.lesson, 10) - 1
    : 0;

  const currentLesson =
    course.lessons.length > 0 && activeLessonIndex >= 0 && activeLessonIndex < course.lessons.length
      ? course.lessons[activeLessonIndex]
      : course.lessons[0];

  return (
    <div className="space-y-6">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/[0.08] gap-4">
        <Link
          href={isInstructor ? "/instructor/dashboard" : "/student/dashboard"}
          className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
          <span>{isInstructor ? "Faculty Dashboard" : "Dashboard"}</span>
        </Link>

        {isInstructor ? (
          <span className="inline-flex items-center text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20">
            <Shield className="h-3 w-3 mr-1" />
            Faculty Preview Mode
          </span>
        ) : isEnrolled ? (
          <span className="inline-flex items-center text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20">
            <CheckCircle className="h-3 w-3 mr-1" />
            Enrolled Student
          </span>
        ) : (
          <EnrollButton courseId={course.id} />
        )}
      </div>

      {/* Main Course Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Cinema Stage */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
              {course.category}
            </span>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100 mt-1">{course.title}</h1>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">Faculty: {course.instructor.name}</p>
          </div>

          {currentLesson ? (
            <div className="space-y-4">
              <VideoPlayer url={currentLesson.videoUrl} title={currentLesson.title} />

              <div className="bg-zinc-900/50 p-5 rounded-xl border border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-100">{currentLesson.title}</h2>
                  <span className="text-[10px] font-mono text-zinc-400">
                    Lesson {activeLessonIndex + 1} of {course.lessons.length}
                  </span>
                </div>

                {currentLesson.content && (
                  <p className="text-xs text-zinc-400 leading-relaxed border-t border-white/[0.06] pt-3">
                    {currentLesson.content}
                  </p>
                )}

                {currentLesson.resourceUrl && (
                  <div className="border-t border-white/[0.06] pt-3 flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-zinc-400">Supplementary Material</span>
                    <a
                      href={currentLesson.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center text-[11px] font-mono text-indigo-400 hover:text-indigo-300"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      <span>Download Resource</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900/30 p-12 text-center rounded-xl border border-dashed border-white/10">
              <Video className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
              <p className="text-xs font-mono text-zinc-400">No lessons published yet</p>
            </div>
          )}
        </div>

        {/* Right Column: Lessons Navigator, Assignments & Assessment */}
        <div className="space-y-4">
          {/* Syllabus Navigator */}
          <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/[0.08] space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
              <span>Syllabus Lessons ({course.lessons.length})</span>
            </h3>

            <div className="space-y-1.5">
              {course.lessons.map((lesson, idx) => {
                const isActive = idx === activeLessonIndex;
                return (
                  <Link
                    key={lesson.id}
                    href={`/student/courses/${course.id}?lesson=${idx + 1}`}
                    className={`block p-2.5 rounded-lg border text-xs transition duration-150 flex items-center justify-between ${
                      isActive
                        ? "bg-zinc-800 border-indigo-500/50 text-zinc-100 font-medium"
                        : "bg-zinc-950/60 border-white/[0.04] hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-mono text-zinc-400 w-4">{idx + 1}.</span>
                      <span className="line-clamp-1">{lesson.title}</span>
                    </div>
                    {lesson.videoUrl && <Play className="h-3 w-3 text-zinc-400 shrink-0" />}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Assignments Module */}
          <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/[0.08] space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <FileText className="h-3.5 w-3.5 text-indigo-400" />
              <span>Tasks & Assignments ({course.assignments.length})</span>
            </h3>

            {course.assignments.length === 0 ? (
              <p className="text-xs text-zinc-400 font-mono py-2">No tasks assigned.</p>
            ) : (
              <div className="space-y-2">
                {course.assignments.map((assign) => {
                  const submission = assign.submissions[0];
                  return (
                    <div
                      key={assign.id}
                      className="p-3 bg-zinc-950/60 border border-white/[0.06] rounded-lg text-xs space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-medium text-zinc-200 line-clamp-1">{assign.title}</span>
                        {submission ? (
                          <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                            {submission.grade !== null ? `${submission.grade}/${assign.maxPoints} pts` : "Submitted"}
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                            Pending
                          </span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-white/[0.04] flex justify-between items-center text-[10px] font-mono">
                        <span className="text-zinc-400">
                          {assign.dueDate ? `Due: ${new Date(assign.dueDate).toLocaleDateString()}` : "No deadline"}
                        </span>
                        {!isInstructor && (
                          <Link
                            href={`/student/courses/${course.id}/assignments`}
                            className="text-indigo-400 hover:text-indigo-300"
                          >
                            {submission ? "Review" : "Upload File →"}
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Assessment & Certification Module */}
          <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/[0.08] space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <Award className="h-3.5 w-3.5 text-emerald-400" />
              <span>Assessment & Credential</span>
            </h3>

            {course.quizzes.length === 0 ? (
              <p className="text-xs text-zinc-400 font-mono py-2">No quizzes published.</p>
            ) : (
              <div className="space-y-2.5">
                {course.quizzes.map((quiz) => {
                  const lastAttempt = quiz.attempts[0];
                  return (
                    <div
                      key={quiz.id}
                      className="p-3 bg-zinc-950/60 border border-white/[0.06] rounded-lg text-xs space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-zinc-200">{quiz.title}</span>
                        {lastAttempt && (
                          <span
                            className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${
                              lastAttempt.passed
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            }`}
                          >
                            {lastAttempt.score}%
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-zinc-400">
                        Score {quiz.passingScore}% or higher to unlock verified certificate.
                      </p>

                      {!isInstructor && (
                        <Link
                          href={`/student/courses/${course.id}/quiz`}
                          className="block w-full text-center py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium rounded border border-white/[0.06] transition active:scale-[0.98]"
                        >
                          {lastAttempt?.passed ? "Review Quiz" : "Take Assessment"}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
