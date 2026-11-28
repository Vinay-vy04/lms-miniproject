"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Search, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function VerifySearchPage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="min-h-[75vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-indigo-400 mx-auto shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Credential Verification Registry
          </h1>
          <p className="text-xs text-zinc-400 font-mono">
            Validate the authenticity of certificates issued by this platform
          </p>
        </div>

        <form onSubmit={handleSearch} className="bg-zinc-900/60 p-6 rounded-2xl border border-white/[0.08] shadow-2xl space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="code" className="text-xs font-mono uppercase tracking-wider text-zinc-300">
              Credential ID
            </label>
            <div className="relative">
              <input
                id="code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CERT-2026-XXXX"
                className="w-full bg-zinc-950/80 border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono pl-9"
              />
              <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-xl transition duration-150 active:scale-[0.98] flex items-center justify-center space-x-1.5 shadow-xs"
          >
            <span>Verify Credential</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="text-center">
          <Link href="/" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition">
            &larr; Return to Course Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
