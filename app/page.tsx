import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import Link from "next/link";
import { BookOpen, Video, Award, Upload, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedUser();

  let courses: Array<{
    id: string;
    title: string;
    description: string;
    category: string;
    thumbnail: string | null;
    instructor: { name: string };
    _count: { lessons: number; assignments: number; enrollments: number };
  }> = [];

  try {
    courses = await prisma.course.findMany({
      include: {
        instructor: { select: { name: true } },
        _count: { select: { lessons: true, assignments: true, enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch courses on homepage:", error);
  }

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section with Minimalist Precision */}
      <section className="relative pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-white/[0.06] overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-500/10 blur-[130px] pointer-events-none rounded-full" />

        <div className="max-w-3xl mx-auto text-center space-y-4 relative z-10">
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 bg-zinc-900 border border-white/[0.08] rounded-full text-[11px] font-mono text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            <span>Learning Management Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-zinc-100 leading-tight">
            Modern course management, simplified.
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-zinc-400 leading-relaxed">
            A unified environment for on-demand lectures, assignment submissions, automated assessments, and verified credentials.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            {user ? (
              <Link
                href={user.role === "INSTRUCTOR" ? "/instructor/dashboard" : "/student/dashboard"}
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/login"
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/[0.08] font-medium text-xs rounded-lg transition duration-150 active:scale-[0.98]"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.12] transition space-y-2">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-indigo-400">
              <Video className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-xs font-semibold text-zinc-200">Video Lectures</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Cinema-mode video streaming with supplementary reading notes.
            </p>
          </div>

          <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.12] transition space-y-2">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-indigo-400">
              <Upload className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-xs font-semibold text-zinc-200">Task Submissions</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              File upload pipeline with deadline tracking and faculty grading.
            </p>
          </div>

          <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.12] transition space-y-2">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-indigo-400">
              <BookOpen className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-xs font-semibold text-zinc-200">Online Assessments</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Instant multiple-choice testing with automated score evaluation.
            </p>
          </div>

          <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.12] transition space-y-2">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-emerald-400">
              <Award className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-xs font-semibold text-zinc-200">Verified Credentials</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Tamper-resistant completion certificates with online verification.
            </p>
          </div>
        </div>
      </section>

      {/* Course Catalog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-zinc-100">Course Catalog</h2>
            <p className="text-xs text-zinc-400">Available curriculum</p>
          </div>
          {user?.role === "INSTRUCTOR" && (
            <Link
              href="/instructor/courses/new"
              className="px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-md shadow-xs transition active:scale-[0.98]"
            >
              + Create Course
            </Link>
          )}
        </div>

        {courses.length === 0 ? (
          <div className="bg-zinc-900/30 p-12 text-center rounded-xl border border-dashed border-white/10">
            <BookOpen className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
            <h3 className="text-xs font-semibold text-zinc-300">No courses published yet</h3>
            <p className="text-xs text-zinc-500 mt-1">
              Courses published by faculty will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-zinc-900/50 rounded-xl border border-white/[0.08] hover:border-white/[0.16] transition flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  <div className="h-36 bg-zinc-900 relative overflow-hidden">
                    <img
                      src={
                        course.thumbnail ||
                        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300 opacity-90"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-zinc-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider text-indigo-400 border border-white/[0.08]">
                      {course.category}
                    </div>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <h3 className="text-sm font-semibold text-zinc-100 line-clamp-1 group-hover:text-indigo-400 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-3">
                    <span>{course.instructor.name}</span>
                    <span className="tabular-nums">{course._count.lessons} lessons</span>
                  </div>

                  <Link
                    href={user ? `/student/courses/${course.id}` : "/login"}
                    className="block text-center w-full py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-medium rounded-lg border border-white/[0.06] transition duration-150 active:scale-[0.98]"
                  >
                    {user?.role === "INSTRUCTOR"
                      ? "Faculty Preview"
                      : user?.role === "STUDENT"
                      ? "Access Course"
                      : "Sign In to Enroll"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
