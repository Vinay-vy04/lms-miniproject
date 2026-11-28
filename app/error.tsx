"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App boundary error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="p-6 bg-zinc-900/60 border border-rose-500/20 rounded-2xl max-w-sm w-full shadow-2xl space-y-3">
        <div className="w-10 h-10 bg-rose-500/10 text-rose-400 rounded-xl flex items-center justify-center mx-auto border border-rose-500/20">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h2 className="text-sm font-semibold text-zinc-100">Application Error</h2>
        <p className="text-xs font-mono text-zinc-400">
          {error.message || "An unexpected error occurred."}
        </p>
        <button
          onClick={() => reset()}
          className="mt-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg border border-white/[0.08] transition inline-flex items-center space-x-1.5 active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </button>
      </div>
    </div>
  );
}
