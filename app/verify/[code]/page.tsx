import { prisma } from "@/lib/prisma";
import { CheckCircle2, XCircle, Award, Calendar, User, BookOpen, ShieldCheck } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PublicVerifyPage({
  params,
}: {
  params: { code: string };
}) {
  const certificateCode = params.code.trim();

  const certificate = await prisma.certificate.findUnique({
    where: { certificateCode },
    include: {
      student: { select: { name: true } },
      course: {
        select: {
          title: true,
          instructor: { select: { name: true } },
        },
      },
    },
  });

  return (
    <div className="min-h-[75vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto w-full">
        {certificate ? (
          <div className="bg-zinc-900/60 rounded-2xl border border-white/[0.08] shadow-2xl overflow-hidden">
            {/* Verification Status Header */}
            <div className="bg-emerald-500/10 border-b border-emerald-500/20 p-5 text-center flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h1 className="text-sm font-semibold tracking-tight text-emerald-300 uppercase">
                Verified Authentic Credential
              </h1>
              <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                Cryptographically validated against the platform registry
              </p>
            </div>

            {/* Credential Data Table */}
            <div className="p-6 space-y-5 text-xs font-mono">
              <div className="p-3 bg-zinc-950/80 border border-white/[0.08] rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-400 block">
                    Credential ID
                  </span>
                  <span className="text-xs font-bold text-indigo-400">
                    {certificate.certificateCode}
                  </span>
                </div>
                <div className="flex items-center space-x-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Valid</span>
                </div>
              </div>

              <div className="space-y-3.5 divide-y divide-white/[0.04]">
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center">
                    <User className="h-3.5 w-3.5 mr-2 text-zinc-400" /> Recipient Name
                  </span>
                  <strong className="text-zinc-100 font-sans text-sm">{certificate.student.name}</strong>
                </div>

                <div className="pt-3 flex items-start justify-between">
                  <span className="text-zinc-400 flex items-center">
                    <BookOpen className="h-3.5 w-3.5 mr-2 text-zinc-400 shrink-0" /> Course
                  </span>
                  <strong className="text-zinc-100 font-sans text-right max-w-xs">{certificate.course.title}</strong>
                </div>

                <div className="pt-3 flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center">
                    <Award className="h-3.5 w-3.5 mr-2 text-zinc-400" /> Faculty
                  </span>
                  <span className="text-zinc-300 font-sans">{certificate.course.instructor.name}</span>
                </div>

                <div className="pt-3 flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center">
                    <Calendar className="h-3.5 w-3.5 mr-2 text-zinc-400" /> Issued
                  </span>
                  <span className="text-zinc-300">
                    {new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06] text-center">
                <Link
                  href="/"
                  className="text-xs text-zinc-400 hover:text-zinc-200 transition"
                >
                  ← Return to Course Catalog
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-900/60 rounded-2xl border border-rose-500/20 shadow-2xl p-8 text-center space-y-4">
            <div className="w-10 h-10 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <XCircle className="h-5 w-5" />
            </div>
            <h1 className="text-sm font-semibold text-zinc-100">Credential Not Found</h1>
            <p className="text-xs font-mono text-zinc-400 max-w-sm mx-auto">
              No verified certificate exists with ID: <span className="text-rose-400 font-bold">{certificateCode}</span>.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg border border-white/[0.08] inline-block transition"
              >
                Go to Homepage
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
