import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6">
      <div className="p-3 bg-zinc-900/60 rounded-xl border border-white/[0.08] flex items-center space-x-2.5 text-zinc-300 shadow-sm font-mono text-xs">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
        <span>Loading resources...</span>
      </div>
    </div>
  );
}
