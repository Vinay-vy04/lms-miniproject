"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookPlus } from "lucide-react";

export default function CreateCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState(
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, description, thumbnail }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create course");
        setLoading(false);
        return;
      }

      router.push(`/instructor/courses/${data.course.id}/edit`);
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/instructor/dashboard"
        className="inline-flex items-center text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
        <span>Faculty Dashboard</span>
      </Link>

      <div className="bg-zinc-900/60 p-6 sm:p-8 rounded-2xl border border-white/[0.08] shadow-xl space-y-5">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
            Curriculum Builder
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100 mt-1">
            Create Course
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Define course metadata. Lessons, video lectures, and assessments will be configured in the next step.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Course Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems Architecture"
              className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            >
              <option value="Web Development">Web Development</option>
              <option value="Cloud Computing">Cloud Computing</option>
              <option value="Database Systems">Database Systems</option>
              <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
              <option value="Artificial Intelligence">Artificial Intelligence</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Description
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed syllabus overview and learning outcomes..."
              className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Cover Image URL
            </label>
            <input
              type="url"
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5 disabled:opacity-40"
            >
              <BookPlus className="h-3.5 w-3.5" />
              <span>{loading ? "Creating..." : "Save & Continue to Syllabus"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
