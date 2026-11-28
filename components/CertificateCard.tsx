"use client";

import { Award, Printer, Share2, ExternalLink, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface CertificateCardProps {
  certificate: {
    id: string;
    certificateCode: string;
    issuedAt: Date | string;
    student: {
      name: string;
    };
    course: {
      title: string;
    };
  };
}

export default function CertificateCard({ certificate }: CertificateCardProps) {
  const [copied, setCopied] = useState(false);

  const issueDateFormatted = new Date(certificate.issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const verifyUrl = `/verify/${certificate.certificateCode}`;

  const handleCopyLink = () => {
    const fullUrl = `${window.location.origin}${verifyUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Controls (Hidden on print) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08] print:hidden">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-100">
            Certificate of Completion
          </h2>
          <p className="text-xs text-zinc-400">Verified official credential</p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/[0.08] text-xs font-medium rounded-lg transition duration-150 active:scale-[0.98] flex items-center space-x-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{copied ? "Copied Link!" : "Copy Link"}</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Export PDF</span>
          </button>
        </div>
      </div>

      {/* Distinguished Certificate Frame */}
      <div
        id="certificate-print-area"
        className="relative bg-zinc-900/60 p-8 sm:p-14 rounded-2xl border border-white/[0.12] shadow-2xl text-center text-zinc-100 overflow-hidden print:bg-white print:text-zinc-950 print:border-2 print:border-zinc-900"
      >
        {/* Top Header Seal */}
        <div className="flex justify-between items-center mb-8">
          <div className="text-left font-mono text-[10px] uppercase tracking-wider text-zinc-400 print:text-zinc-600">
            <span>Verified Educational Record</span>
            <p className="text-zinc-400 print:text-zinc-600">Tamper-Proof Credential</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-zinc-800/80 border border-white/10 flex items-center justify-center text-indigo-400 shadow-sm print:border-zinc-300">
            <Award className="h-6 w-6 stroke-1 text-indigo-400 print:text-zinc-900" />
          </div>
          <div className="text-right font-mono text-[10px] uppercase tracking-wider text-zinc-400 print:text-zinc-600">
            <span>Official Accreditation</span>
            <p className="text-zinc-400 print:text-zinc-600">Certified Curriculum</p>
          </div>
        </div>

        {/* Certificate Title */}
        <div className="space-y-1.5 mt-2">
          <h1 className="text-2xl sm:text-4xl font-serif tracking-widest uppercase font-bold text-zinc-100 print:text-zinc-950">
            Certificate of Completion
          </h1>
          <p className="text-[11px] font-mono tracking-widest uppercase text-indigo-400 print:text-zinc-700">
            This certifies that
          </p>
        </div>

        {/* Student Name */}
        <div className="my-8">
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white print:text-zinc-950 border-b border-white/20 print:border-zinc-300 pb-3 inline-block px-8">
            {certificate.student.name}
          </h2>
        </div>

        {/* Description Body */}
        <p className="max-w-xl mx-auto text-xs sm:text-sm text-zinc-300 print:text-zinc-700 leading-relaxed">
          has successfully completed all requirements, lectures, practical assignments, and attained a passing grade in the comprehensive assessment for:
        </p>

        <h3 className="text-lg sm:text-xl font-semibold text-zinc-100 print:text-zinc-900 my-4 max-w-lg mx-auto">
          {certificate.course.title}
        </h3>

        {/* Date, Verification Code & Authority */}
        <div className="mt-12 pt-6 border-t border-white/[0.08] print:border-zinc-300 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-xs font-mono">
          {/* Issue Date */}
          <div className="text-left sm:text-center space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 print:text-zinc-600 block">
              Issue Date
            </span>
            <span className="text-zinc-200 print:text-zinc-900 font-medium">{issueDateFormatted}</span>
          </div>

          {/* Verification Code */}
          <div className="p-3 bg-zinc-950/80 print:bg-zinc-50 rounded-lg border border-white/[0.08] print:border-zinc-300 inline-block">
            <span className="block text-[9px] uppercase tracking-wider text-zinc-400 print:text-zinc-600">
              Credential ID
            </span>
            <span className="text-xs font-bold text-indigo-400 print:text-zinc-950">
              {certificate.certificateCode}
            </span>
            <Link
              href={verifyUrl}
              target="_blank"
              className="mt-1 flex items-center justify-center space-x-1 text-[10px] text-zinc-400 hover:text-zinc-200 print:hidden"
            >
              <span>Verify Online</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          </div>

          {/* Authorized Signature */}
          <div className="text-right sm:text-center space-y-1">
            <div className="border-b border-zinc-500 print:border-zinc-400 w-32 mx-auto mb-1">
              <span className="font-serif italic text-sm text-zinc-300 print:text-zinc-800">
                Academic Authority
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 print:text-zinc-600 block">
              Certified Signature
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
