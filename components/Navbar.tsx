"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { GraduationCap, LogOut, LayoutDashboard, Menu, X } from "lucide-react";

interface NavbarProps {
  user?: {
    id: string;
    name: string;
    email: string;
    role: "STUDENT" | "INSTRUCTOR";
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout error", err);
      window.location.href = "/login";
    }
  };

  const isInstructor = user?.role === "INSTRUCTOR";
  const dashboardLink = isInstructor ? "/instructor/dashboard" : "/student/dashboard";

  return (
    <nav className="bg-zinc-950/80 backdrop-blur-md border-b border-white/[0.08] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14 items-center">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center space-x-2 text-zinc-100 hover:text-white transition duration-150 group"
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:border-indigo-500/50 transition">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-zinc-100">
              LMS<span className="text-indigo-400">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-5">
            <Link
              href="/"
              className={`text-xs font-medium transition-colors duration-150 ${
                pathname === "/" ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Courses
            </Link>

            {user ? (
              <>
                <Link
                  href={dashboardLink}
                  className={`flex items-center space-x-1.5 text-xs font-medium transition-colors duration-150 ${
                    pathname.startsWith("/student") || pathname.startsWith("/instructor")
                      ? "text-indigo-400"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </Link>

                {/* User Profile & Role Chip */}
                <div className="flex items-center space-x-3 pl-3 border-l border-white/[0.08]">
                  <div className="text-right">
                    <p className="text-xs font-medium text-zinc-200 leading-none">{user.name}</p>
                    <span
                      className={`inline-block mt-0.5 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        isInstructor
                          ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                          : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-900 rounded-md transition duration-150 active:scale-[0.98]"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2.5">
                <Link
                  href="/login"
                  className="text-xs font-medium text-zinc-300 hover:text-zinc-100 px-3 py-1.5 rounded-md hover:bg-zinc-900 border border-transparent hover:border-white/[0.06] transition duration-150"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white px-3 py-1.5 rounded-md shadow-xs transition duration-150 active:scale-[0.98]"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-zinc-950 px-4 pt-3 pb-4 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-xs font-medium text-zinc-300 hover:bg-zinc-900"
          >
            Courses
          </Link>

          {user ? (
            <>
              <Link
                href={dashboardLink}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-xs font-medium text-indigo-400 hover:bg-zinc-900"
              >
                {isInstructor ? "Instructor Dashboard" : "Student Dashboard"}
              </Link>
              <div className="pt-2 border-t border-white/[0.08] flex justify-between items-center px-3">
                <div>
                  <p className="text-xs font-medium text-zinc-200">{user.name}</p>
                  <p className="text-[11px] font-mono text-zinc-500">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-xs font-semibold px-2.5 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-md hover:bg-rose-500/20"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2 border-t border-white/[0.08] flex flex-col space-y-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2 border border-white/10 rounded-md text-xs font-medium text-zinc-300 hover:bg-zinc-900"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2 bg-zinc-100 rounded-md text-xs font-medium text-zinc-950 hover:bg-white"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
