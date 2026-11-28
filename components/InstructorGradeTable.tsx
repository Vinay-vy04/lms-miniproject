"use client";

import { useState } from "react";
import { Download, CheckCircle, Clock, FileText, Send, User } from "lucide-react";

interface SubmissionItem {
  id: string;
  fileName: string;
  fileData: string;
  fileSize: number;
  submittedAt: Date | string;
  grade: number | null;
  feedback: string | null;
  student: {
    id: string;
    name: string;
    email: string;
  };
  assignment: {
    id: string;
    title: string;
    maxPoints: number;
  };
}

interface Props {
  submissions: SubmissionItem[];
}

export default function InstructorGradeTable({ submissions }: Props) {
  const [items, setItems] = useState<SubmissionItem[]>(submissions);
  const [grades, setGrades] = useState<Record<string, { grade: string; feedback: string }>>(
    submissions.reduce((acc, sub) => {
      acc[sub.id] = {
        grade: sub.grade !== null ? String(sub.grade) : "",
        feedback: sub.feedback || "",
      };
      return acc;
    }, {} as Record<string, { grade: string; feedback: string }>)
  );
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleSaveGrade = async (submissionId: string) => {
    const input = grades[submissionId];
    if (!input || input.grade === "") {
      alert("Please enter a numeric score.");
      return;
    }

    setSavingId(submissionId);
    try {
      const res = await fetch("/api/assignments/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          grade: Number(input.grade),
          feedback: input.feedback,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setItems((prev) =>
          prev.map((s) =>
            s.id === submissionId
              ? { ...s, grade: Number(input.grade), feedback: input.feedback }
              : s
          )
        );
        alert("Evaluation saved successfully.");
      } else {
        alert(data.error || "Failed to save score");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving evaluation");
    } finally {
      setSavingId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-zinc-900/30 p-12 text-center rounded-xl border border-dashed border-white/10">
        <FileText className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
        <h3 className="text-xs font-semibold text-zinc-300">No Submissions Recorded</h3>
        <p className="text-xs text-zinc-500 mt-1">
          When students upload assignment documents, they will appear in this ledger.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((sub) => {
        const inputState = grades[sub.id] || { grade: "", feedback: "" };
        const isGraded = sub.grade !== null;

        return (
          <div
            key={sub.id}
            className={`p-5 rounded-2xl border transition ${
              isGraded ? "bg-zinc-900/40 border-white/[0.08]" : "bg-zinc-900/80 border-indigo-500/30"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              {/* Student & Submission Info */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-white/[0.06] flex items-center justify-center text-zinc-400">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-100">{sub.student.name}</h4>
                    <p className="text-[10px] font-mono text-zinc-400">{sub.student.email}</p>
                  </div>
                </div>

                <div className="pl-9 space-y-1">
                  <p className="text-xs text-zinc-300">
                    <strong className="text-zinc-400 font-mono text-[10px] uppercase tracking-wider mr-1">
                      Task:
                    </strong>{" "}
                    {sub.assignment.title}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-400">
                    Submitted: {new Date(sub.submittedAt).toLocaleString()}
                  </p>

                  <div className="pt-2">
                    <a
                      href={sub.fileData}
                      download={sub.fileName}
                      className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded border border-white/[0.06] text-xs font-mono transition"
                    >
                      <Download className="h-3 w-3" />
                      <span>{sub.fileName}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Grading Form */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-white/[0.08] w-full md:w-72 space-y-3 font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400">Score & Feedback</span>
                  {isGraded ? (
                    <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Graded ({sub.grade}/{sub.assignment.maxPoints})
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 flex items-center">
                      <Clock className="h-3 w-3 mr-1" /> Ungraded
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-wider text-zinc-400 mb-1">
                    Points (Max {sub.assignment.maxPoints})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={sub.assignment.maxPoints}
                    value={inputState.grade}
                    onChange={(e) =>
                      setGrades((prev) => ({
                        ...prev,
                        [sub.id]: { ...inputState, grade: e.target.value },
                      }))
                    }
                    placeholder={`0 - ${sub.assignment.maxPoints}`}
                    className="w-full px-2 py-1 bg-zinc-900 border border-white/[0.08] rounded text-xs text-zinc-100 tabular-nums focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-wider text-zinc-400 mb-1">
                    Written Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={inputState.feedback}
                    onChange={(e) =>
                      setGrades((prev) => ({
                        ...prev,
                        [sub.id]: { ...inputState, feedback: e.target.value },
                      }))
                    }
                    placeholder="Feedback for the student..."
                    className="w-full px-2 py-1 bg-zinc-900 border border-white/[0.08] rounded text-xs text-zinc-100 font-sans focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  disabled={savingId === sub.id}
                  onClick={() => handleSaveGrade(sub.id)}
                  className="w-full py-1.5 px-3 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-sans font-medium rounded shadow-xs transition duration-150 active:scale-[0.98] flex items-center justify-center space-x-1 disabled:opacity-40"
                >
                  <Send className="h-3 w-3" />
                  <span>{savingId === sub.id ? "Saving..." : "Save Evaluation"}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
