import Link from "next/link";
import { GraduationCap, ShieldCheck, Award } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400 border-t border-white/[0.08] py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2 text-zinc-100">
              <div className="w-6 h-6 rounded bg-zinc-900 border border-white/10 flex items-center justify-center text-indigo-400">
                <GraduationCap className="h-3.5 w-3.5" />
              </div>
              <span className="font-semibold text-sm tracking-tight text-zinc-100">LMS Platform</span>
            </div>
            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              Modern online learning infrastructure with role-based access control, integrated lecture streams, assignment submissions, automated assessments, and verified credential generation.
            </p>
            <div className="flex items-center space-x-2 pt-1 text-[11px] font-mono text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-mono uppercase tracking-wider text-zinc-300 font-semibold">
              Platform
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/" className="hover:text-zinc-200 transition-colors">Course Catalog</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-zinc-200 transition-colors">Sign In</Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-zinc-200 transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          {/* Verification & Trust */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-mono uppercase tracking-wider text-zinc-300 font-semibold">
              Credentialing
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/verify" className="hover:text-zinc-200 transition-colors">
                  Credential Verification
                </Link>
              </li>
              <li className="text-zinc-400 flex items-center space-x-1">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400 mr-1" />
                <span>Tamper-Resistant Records</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row justify-between items-center text-[11px] text-zinc-400 font-mono gap-2">
          <p>© {new Date().getFullYear()} LMS Platform Inc. All rights reserved.</p>
          <div className="flex space-x-4">
            <span className="hover:text-zinc-400 transition cursor-pointer">Privacy</span>
            <span className="hover:text-zinc-400 transition cursor-pointer">Terms</span>
            <span className="hover:text-zinc-400 transition cursor-pointer">Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
