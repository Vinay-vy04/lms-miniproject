"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GraduationCap, UserPlus, AlertCircle, BookOpen, Presentation } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "INSTRUCTOR">("STUDENT");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      if (data.user.role === "INSTRUCTOR") {
        window.location.href = "/instructor/dashboard";
      } else {
        window.location.href = "/student/dashboard";
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm text-center">
        <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-indigo-400 mx-auto mb-3 shadow-xs">
          <GraduationCap className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Create an account</h2>
        <p className="text-xs text-zinc-400 mt-1">Select your role to access your portal</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="bg-zinc-900/60 p-6 rounded-2xl border border-white/[0.08] shadow-xl space-y-5">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection Tabs */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("STUDENT")}
                  className={`p-2.5 rounded-lg border text-left transition duration-150 active:scale-[0.98] ${
                    role === "STUDENT"
                      ? "bg-zinc-800 border-indigo-500/60 text-zinc-100"
                      : "bg-zinc-950 border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                  }`}
                >
                  <div className="flex items-center space-x-1.5 font-medium text-xs text-zinc-200">
                    <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Student</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 mt-0.5 block">Learn and earn certificates</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("INSTRUCTOR")}
                  className={`p-2.5 rounded-lg border text-left transition duration-150 active:scale-[0.98] ${
                    role === "INSTRUCTOR"
                      ? "bg-zinc-800 border-indigo-500/60 text-zinc-100"
                      : "bg-zinc-950 border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                  }`}
                >
                  <div className="flex items-center space-x-1.5 font-medium text-xs text-zinc-200">
                    <Presentation className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Instructor</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 mt-0.5 block">Create courses and grade</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center justify-center space-x-1.5 disabled:opacity-50"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{loading ? "Creating..." : "Create Account"}</span>
            </button>
          </form>

          <p className="text-center text-xs text-zinc-400 pt-2 border-t border-white/[0.06]">
            Already have an account?{" "}
            <Link href="/login" className="text-zinc-200 hover:text-white font-medium underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
