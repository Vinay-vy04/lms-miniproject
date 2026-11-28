import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Users,
  FileCheck,
  PlusCircle,
  Settings,
  Clock,
  GraduationCap,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InstructorDashboard() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "INSTRUCTOR") {
    redirect("/login");
  }

  // Fetch courses created by this instructor
  const courses = await prisma.course.findMany({
    where: { instructorId: user.id },
    include: {
      _count: {
        select: {
          lessons: true,
          assignments: true,
          enrollments: true,
          quizzes: true,
        },
      },
      assignments: {
        include: {
          submissions: {
            where: { grade: null }, // Pending reviews
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalEnrollments = courses.reduce((acc, c) => acc + c._count.enrollments, 0);
  const totalLessons = courses.reduce((acc, c) => acc + c._count.lessons, 0);
  const pendingReviewsCount = courses.reduce(
    (acc, c) => acc + c.assignments.reduce((a, as) => a + as.submissions.length, 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* Faculty Command Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-white/[0.08] gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Faculty Workspace: {user.name}
            </h1>
            <span className="inline-flex items-center text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Instructor Authority
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Manage course curriculum, evaluate student submissions, and author online assessments.
          </p>
        </div>

        <Link
          href="/instructor/courses/new"
          className="px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5 self-start md:self-auto"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>New Course</span>
        </Link>
      </div>

      {/* 4-Metric Grid with Tabular Numerics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Active Courses
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">
              {courses.length}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400">
            <BookOpen className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Total Students
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">
              {totalEnrollments}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400">
            <Users className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Lectures Published
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-100 mt-0.5">
              {totalLessons}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400">
            <GraduationCap className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Ungraded Submissions
            </span>
            <div className="text-2xl font-semibold font-mono tabular-nums text-amber-400 mt-0.5">
              {pendingReviewsCount}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-white/[0.08] text-amber-400">
            <Clock className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Courses Under Management */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
            Courses Under Management
          </h2>
          <Link
            href="/instructor/courses/new"
            className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300"
          >
            + Create New Course
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="bg-zinc-900/30 p-10 rounded-xl border border-dashed border-white/10 text-center space-y-2">
            <BookOpen className="h-8 w-8 text-zinc-600 mx-auto" />
            <h3 className="text-xs font-semibold text-zinc-300">No courses created yet</h3>
            <p className="text-xs text-zinc-500">
              Create your first course to add lessons, assignments, and quizzes.
            </p>
            <Link
              href="/instructor/courses/new"
              className="inline-block px-3 py-1.5 bg-zinc-100 text-zinc-950 text-xs font-medium rounded-lg"
            >
              Create Course
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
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
                    <span className="absolute top-2.5 left-2.5 bg-zinc-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider text-indigo-400 border border-white/[0.08]">
                      {course.category}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-semibold text-zinc-100 line-clamp-1">{course.title}</h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/[0.06] text-center font-mono">
                      <div className="p-1.5 bg-zinc-950 rounded border border-white/[0.04]">
                        <span className="block text-xs font-semibold tabular-nums text-zinc-200">
                          {course._count.lessons}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-zinc-500">Lessons</span>
                      </div>
                      <div className="p-1.5 bg-zinc-950 rounded border border-white/[0.04]">
                        <span className="block text-xs font-semibold tabular-nums text-zinc-200">
                          {course._count.enrollments}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-zinc-500">Students</span>
                      </div>
                      <div className="p-1.5 bg-zinc-950 rounded border border-white/[0.04]">
                        <span className="block text-xs font-semibold tabular-nums text-zinc-200">
                          {course._count.assignments}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-zinc-500">Tasks</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 space-y-2">
                  <Link
                    href={`/instructor/courses/${course.id}/edit`}
                    className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-medium rounded-lg border border-white/[0.06] transition flex items-center justify-center space-x-1.5 active:scale-[0.98]"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>Manage Curriculum & Assessments</span>
                  </Link>

                  <Link
                    href={`/instructor/courses/${course.id}/submissions`}
                    className="w-full py-1.5 px-3 bg-zinc-900/60 hover:bg-zinc-900 text-zinc-300 text-xs font-medium rounded-lg border border-white/[0.06] transition flex items-center justify-center space-x-1.5 active:scale-[0.98]"
                  >
                    <FileCheck className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Review Submissions</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
