"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, AlertCircle } from "lucide-react";

interface EnrollButtonProps {
  courseId: string;
}

export default function EnrollButton({ courseId }: EnrollButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnroll = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      const data = await res.json();

      if (res.status === 401) {
        // Session expired or not signed in
        router.push(`/login?redirect=/student/courses/${courseId}`);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Enrollment failed");
        setLoading(false);
        return;
      }

      // Refresh server component to display enrolled state
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Network error while enrolling");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        disabled={loading}
        onClick={handleEnroll}
        className="px-4 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-lg transition duration-150 active:scale-[0.98] flex items-center space-x-1.5 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Enrolling...</span>
          </>
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" />
            <span>Enroll in Course</span>
          </>
        )}
      </button>

      {error && (
        <span className="text-[10px] font-mono text-rose-400 mt-1 flex items-center">
          <AlertCircle className="h-3 w-3 mr-1" />
          {error}
        </span>
      )}
    </div>
  );
}
