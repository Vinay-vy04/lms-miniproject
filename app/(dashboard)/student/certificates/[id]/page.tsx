import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import CertificateCard from "@/components/CertificateCard";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CertificateViewPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const certificate = await prisma.certificate.findUnique({
    where: { id: params.id },
    include: {
      student: { select: { name: true, email: true } },
      course: { select: { title: true } },
    },
  });

  if (!certificate) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="print:hidden">
        <Link
          href="/student/dashboard"
          className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
          <span>Dashboard</span>
        </Link>
      </div>

      <CertificateCard certificate={certificate} />
    </div>
  );
}
