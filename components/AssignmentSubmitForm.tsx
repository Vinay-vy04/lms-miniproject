"use client";

import { useState } from "react";
import FileUploader from "@/components/FileUploader";
import { CheckCircle2, AlertCircle, Send, FileText, Clock, Download } from "lucide-react";

interface AssignmentWithSubmission {
  id: string;
  title: string;
  instructions: string;
  dueDate: Date | string | null;
  maxPoints: number;
  submissions: Array<{
    id: string;
    fileName: string;
    fileSize: number;
    fileData: string;
    submittedAt: Date | string;
    grade: number | null;
    feedback: string | null;
  }>;
}

interface Props {
  assignments: AssignmentWithSubmission[];
}

export default function AssignmentSubmitForm({ assignments }: Props) {
  const [selectedId, setSelectedId] = useState<string>(
    assignments.length > 0 ? assignments[0].id : ""
  );
  const [selectedFile, setSelectedFile] = useState<{
    fileName: string;
    fileData: string;
    fileSize: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ success: boolean; msg: string } | null>(null);

  const currentAssignment = assignments.find((a) => a.id === selectedId);
  const currentSubmission = currentAssignment?.submissions[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !selectedFile) {
      alert("Please choose a file to upload.");
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/assignments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId: selectedId,
          fileName: selectedFile.fileName,
          fileData: selectedFile.fileData,
          fileSize: selectedFile.fileSize,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setStatus({ success: true, msg: "Document uploaded successfully!" });
        setSelectedFile(null);
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        setStatus({ success: false, msg: data.error || "Submission failed" });
      }
    } catch (err) {
      console.error(err);
      setStatus({ success: false, msg: "Failed to submit assignment." });
    } finally {
      setSubmitting(false);
    }
  };

  if (assignments.length === 0) {
    return (
      <div className="bg-zinc-900/30 p-12 text-center rounded-xl border border-dashed border-white/10">
        <FileText className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
        <h3 className="text-xs font-semibold text-zinc-300">No Assignments Found</h3>
        <p className="text-xs text-zinc-500 mt-1">
          The instructor has not posted any tasks for this course.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Assignment Tabs */}
      <div className="flex flex-wrap gap-2">
        {assignments.map((assign, idx) => {
          const isSelected = assign.id === selectedId;
          const hasSub = assign.submissions.length > 0;
          return (
            <button
              key={assign.id}
              onClick={() => {
                setSelectedId(assign.id);
                setStatus(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition duration-150 border flex items-center space-x-1.5 active:scale-[0.98] ${
                isSelected
                  ? "bg-zinc-100 text-zinc-950 border-white font-semibold"
                  : "bg-zinc-900/60 text-zinc-400 border-white/[0.06] hover:text-zinc-200"
              }`}
            >
              <span>Task {idx + 1}</span>
              {hasSub && (
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-zinc-950" : "bg-emerald-400"}`} />
              )}
            </button>
          );
        })}
      </div>

      {currentAssignment && (
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-white/[0.08] space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
                {currentAssignment.title}
              </h2>
              <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 bg-zinc-800 text-zinc-300 border border-white/[0.06] rounded">
                Max Score: {currentAssignment.maxPoints} pts
              </span>
            </div>
            {currentAssignment.dueDate && (
              <p className="text-xs font-mono text-zinc-400 flex items-center">
                <Clock className="h-3.5 w-3.5 mr-1 text-zinc-500" />
                Deadline: {new Date(currentAssignment.dueDate).toLocaleString()}
              </p>
            )}
            <div className="mt-3 p-3.5 bg-zinc-950/60 rounded-xl border border-white/[0.06] text-xs text-zinc-300 leading-relaxed">
              <strong className="block text-zinc-400 font-mono text-[10px] uppercase tracking-wider mb-1">
                Instructions:
              </strong>
              <p>{currentAssignment.instructions}</p>
            </div>
          </div>

          {/* Existing Submission Details */}
          {currentSubmission && (
            <div className="p-4 bg-zinc-950/80 border border-emerald-500/20 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 flex items-center">
                  <CheckCircle2 className="h-4 w-4 mr-1.5" />
                  Submitted Document
                </span>
                <span className="text-zinc-400">
                  {new Date(currentSubmission.submittedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-zinc-200">{currentSubmission.fileName}</span>
                <a
                  href={currentSubmission.fileData}
                  download={currentSubmission.fileName}
                  className="inline-flex items-center text-xs font-mono text-indigo-400 hover:text-indigo-300"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  <span>Download</span>
                </a>
              </div>

              {currentSubmission.grade !== null ? (
                <div className="pt-2 border-t border-white/[0.06] mt-2">
                  <span className="text-xs font-mono text-emerald-400 font-medium">
                    Faculty Score: {currentSubmission.grade}/{currentAssignment.maxPoints}
                  </span>
                  {currentSubmission.feedback && (
                    <p className="text-xs text-zinc-400 mt-1 italic">
                      Remarks: &quot;{currentSubmission.feedback}&quot;
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[11px] font-mono text-amber-400 pt-1">
                  Status: Pending faculty evaluation. You may re-upload below.
                </p>
              )}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300">
              {currentSubmission ? "Re-upload Document" : "Submit Document"}
            </h3>

            {status && (
              <div
                className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
                  status.success
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                }`}
              >
                {status.success ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{status.msg}</span>
              </div>
            )}

            <FileUploader onFileSelect={setSelectedFile} maxSizeMB={10} />

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting || !selectedFile}
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-lg shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? "Uploading..." : "Submit File"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
