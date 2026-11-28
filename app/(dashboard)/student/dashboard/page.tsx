import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Award,
  FileCheck,
  Video,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "STUDENT") {
    redirect("/login");
  }

  // 1. Fetch Student enrollments
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: user.id },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          _count: { select: { lessons: true, assignments: true, quizzes: true } },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  // 2. Fetch Student submissions with grades
  const submissions = await prisma.submission.findMany({
    where: { studentId: user.id },
    include: {
      assignment: {
        include: { course: { select: { title: true } } },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  // 3. Fetch Quiz attempts
  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { studentId: user.id },
    include: {
      quiz: {
        include: { course: { select: { title: true } } },
      },
    },
    orderBy: { attemptedAt: "desc" },
  });

  // 4. Fetch Earned Certificates
  const certificates = await prisma.certificate.findMany({
    where: { studentId: user.id },
    include: {
      course: { select: { title: true } },
    },
    orderBy: { issuedAt: "desc" },
  });

  return (
    <div className="space-y-8">
      {/* Executive Command Center Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-white/[0.08] gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Welcome, {user.name}
            </h1>
            <span className="inline-flex items-center text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
              Active Student
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Track lecture progress, submission evaluations, and verified credentials.
          </p>
        </div>

        <Link
          href="/"
          className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/[0.08] text-xs font-medium rounded-lg transition duration-150 active:scale-[0.98] self-start md:self-auto"
        >
          Browse Catalog
        </Link>
      </div>

      {/* 4-Metric Grid with Tabular Numerics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Enrolled Courses
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">
              {enrollments.length}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400">
            <BookOpen className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Tasks Submitted
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">
              {submissions.length}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400">
            <FileCheck className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Quizzes Taken
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">
              {quizAttempts.length}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Certificates
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-emerald-400 mt-0.5">
              {certificates.length}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-emerald-400">
            <Award className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Enrolled Courses Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400">Active Curriculum</h2>
        </div>

        {enrollments.length === 0 ? (
          <div className="bg-zinc-900/30 p-10 rounded-xl border border-dashed border-white/10 text-center">
            <p className="text-xs text-zinc-400">You are not enrolled in any courses currently.</p>
            <Link
              href="/"
              className="mt-3 inline-block px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-lg transition"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrollments.map(({ course, completed }) => (
              <div
                key={course.id}
                className="bg-zinc-900/50 rounded-xl border border-white/[0.08] hover:border-white/[0.16] transition flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="h-32 bg-zinc-900 relative">
                    <img
                      src={
                        course.thumbnail ||
                        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={course.title}
                      className="w-full h-full object-cover opacity-80"
                    />
                    {completed ? (
                      <span className="absolute top-2.5 right-2.5 bg-emerald-500/10 backdrop-blur-md text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono font-medium flex items-center">
                        <CheckCircle className="h-3 w-3 mr-1" /> Completed
                      </span>
                    ) : (
                      <span className="absolute top-2.5 right-2.5 bg-zinc-950/80 backdrop-blur-md text-zinc-300 border border-white/[0.08] px-2 py-0.5 rounded text-[10px] font-mono">
                        In Progress
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
                      {course.category}
                    </span>
                    <h3 className="text-sm font-semibold text-zinc-100 line-clamp-1">{course.title}</h3>
                    <p className="text-xs text-zinc-400 font-mono">Instructor: {course.instructor.name}</p>

                    <div className="mt-3 flex items-center space-x-3 text-[11px] font-mono text-zinc-400 pt-2 border-t border-white/[0.06]">
                      <span className="flex items-center">
                        <Video className="h-3 w-3 mr-1 text-zinc-400" />
                        {course._count.lessons} lessons
                      </span>
                      <span className="flex items-center">
                        <FileCheck className="h-3 w-3 mr-1 text-zinc-400" />
                        {course._count.assignments} tasks
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <Link
                    href={`/student/courses/${course.id}`}
                    className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium rounded-lg border border-white/[0.06] transition flex items-center justify-center space-x-1.5 active:scale-[0.98]"
                  >
                    <span>Resume Course</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submissions Ledger & Verified Credentials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assignment Submissions Ledger */}
        <div className="bg-zinc-900/40 p-5 rounded-xl border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <FileCheck className="h-4 w-4 text-indigo-400" />
              <span>Assignment Submissions</span>
            </h2>
          </div>

          {submissions.length === 0 ? (
            <p className="text-xs text-zinc-400 py-6 text-center font-mono">No submissions recorded yet.</p>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {submissions.map((sub) => (
                <div key={sub.id} className="py-2.5 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-zinc-200">{sub.assignment.title}</p>
                    <p className="text-[11px] font-mono text-zinc-400">{sub.fileName}</p>
                  </div>

                  <div className="text-right">
                    {sub.grade !== null ? (
                      <span className="text-[11px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {sub.grade}/{sub.assignment.maxPoints} pts
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center">
                        <Clock className="h-3 w-3 mr-1" /> Reviewing
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Earned Credentials */}
        <div className="bg-zinc-900/40 p-5 rounded-xl border border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <Award className="h-4 w-4 text-emerald-400" />
              <span>Issued Credentials</span>
            </h2>
          </div>

          {certificates.length === 0 ? (
            <p className="text-xs text-zinc-400 py-6 text-center font-mono">
              Complete course requirements & pass assessments to earn credentials.
            </p>
          ) : (
            <div className="space-y-2.5">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3 bg-zinc-950/60 border border-white/[0.08] rounded-lg flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-zinc-200">{cert.course.title}</h4>
                    <p className="text-[10px] font-mono text-zinc-400">{cert.certificateCode}</p>
                  </div>
                  <Link
                    href={`/student/certificates/${cert.id}`}
                    className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded border border-white/[0.06] transition"
                  >
                    View Credential
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
