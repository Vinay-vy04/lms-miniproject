"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { GraduationCap, LogIn, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        setLoading(false);
        return;
      }

      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else if (data.user.role === "INSTRUCTOR") {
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
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Sign in to LMS</h2>
        <p className="text-xs text-zinc-400 mt-1">Enter your credentials to access your portal</p>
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
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Password
                </label>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center justify-center space-x-1.5 disabled:opacity-50"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{loading ? "Authenticating..." : "Sign In"}</span>
            </button>
          </form>

          <p className="text-center text-xs text-zinc-400 pt-2 border-t border-white/[0.06]">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-zinc-200 hover:text-white font-medium underline underline-offset-4">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
