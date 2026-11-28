"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { CheckCircle2, XCircle, Award, AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";

interface Question {
  id: string;
  questionText: string;
  optionsJson: string;
  correctIndex?: number;
}

interface QuizRunnerProps {
  quizId: string;
  courseId: string;
  title: string;
  passingScore: number;
  questions: Question[];
  previousAttempt?: {
    score: number;
    passed: boolean;
  } | null;
}

export default function QuizRunner({
  quizId,
  courseId,
  title,
  passingScore,
  questions,
  previousAttempt,
}: QuizRunnerProps) {
  const router = useRouter();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    totalQuestions: number;
    results: Array<{
      questionId: string;
      selected: number | undefined;
      correctIndex: number;
      isCorrect: boolean;
    }>;
  } | null>(null);

  const [claimingCert, setClaimingCert] = useState(false);
  const [certMessage, setCertMessage] = useState<string | null>(null);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (result) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmit = async () => {
    const answersPayload = Object.entries(selectedAnswers).map(([questionId, selectedIndex]) => ({
      questionId,
      selectedIndex,
    }));

    if (answersPayload.length < questions.length) {
      if (!confirm("You have unanswered questions. Do you still wish to submit?")) {
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, answers: answersPayload }),
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data);
        if (data.passed) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      } else {
        alert(data.error || "Failed to submit assessment");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting assessment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimCertificate = async () => {
    setClaimingCert(true);
    try {
      const res = await fetch("/api/certificate/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/student/certificates/${data.certificate.id}`);
      } else {
        setCertMessage(data.error || "Could not generate certificate");
      }
    } catch (err) {
      console.error(err);
      setCertMessage("Failed to generate certificate");
    } finally {
      setClaimingCert(false);
    }
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Quiz Header & Status */}
      <div className="bg-zinc-900/50 p-6 rounded-2xl border border-white/[0.08] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-zinc-800 text-indigo-400 rounded border border-white/[0.06]">
              Course Assessment
            </span>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100 mt-2">{title}</h1>
            <p className="text-xs font-mono text-zinc-400 mt-1">
              Passing threshold: <span className="text-zinc-200">{passingScore}%</span> • Total Questions:{" "}
              <span className="text-zinc-200">{questions.length}</span>
            </p>
          </div>

          {previousAttempt && !result && (
            <div className="p-3 bg-zinc-950 border border-white/[0.08] rounded-xl text-right font-mono">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Last Attempt</span>
              <span
                className={`text-sm font-semibold tabular-nums ${
                  previousAttempt.passed ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {previousAttempt.score}% ({previousAttempt.passed ? "Passed" : "Retake Needed"})
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Result Banner if submitted */}
      {result && (
        <div
          className={`p-5 rounded-2xl border ${
            result.passed
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-200"
              : "bg-rose-500/10 border-rose-500/25 text-rose-200"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <div
                className={`p-2.5 rounded-xl ${
                  result.passed ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                }`}
              >
                {result.passed ? <Award className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">
                  {result.passed ? "Assessment Passed!" : "Passing Threshold Not Met"}
                </h3>
                <p className="text-xs font-mono opacity-90 mt-0.5">
                  Score: <strong className="tabular-nums">{result.score}%</strong> ({result.correctCount}/
                  {result.totalQuestions} correct). Required: {passingScore}%.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {result.passed ? (
                <button
                  onClick={handleClaimCertificate}
                  disabled={claimingCert}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-xs rounded-lg shadow-sm transition active:scale-[0.98] flex items-center space-x-1.5"
                >
                  <Award className="h-4 w-4" />
                  <span>{claimingCert ? "Issuing..." : "Claim Credential"}</span>
                </button>
              ) : (
                <button
                  onClick={resetQuiz}
                  className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs rounded-lg border border-white/[0.08] transition active:scale-[0.98] flex items-center space-x-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake</span>
                </button>
              )}
            </div>
          </div>
          {certMessage && <p className="text-xs text-rose-400 mt-2 font-mono">{certMessage}</p>}
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, qIndex) => {
          let options: string[] = [];
          try {
            options = JSON.parse(q.optionsJson);
          } catch {
            options = [];
          }

          const qResult = result?.results.find((r) => r.questionId === q.id);

          return (
            <div
              key={q.id}
              className={`bg-zinc-900/50 p-5 rounded-2xl border transition ${
                qResult
                  ? qResult.isCorrect
                    ? "border-emerald-500/30 bg-emerald-500/[0.02]"
                    : "border-rose-500/30 bg-rose-500/[0.02]"
                  : "border-white/[0.08]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-sm font-medium text-zinc-200">
                  <span className="text-indigo-400 font-mono mr-2">Q{qIndex + 1}.</span>
                  {q.questionText}
                </h2>
                {qResult && (
                  <div>
                    {qResult.isCorrect ? (
                      <span className="flex items-center text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Correct
                      </span>
                    ) : (
                      <span className="flex items-center text-[10px] font-mono font-medium text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                        <XCircle className="h-3.5 w-3.5 mr-1" /> Incorrect
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Options */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options.map((opt, optIndex) => {
                  const isSelected = selectedAnswers[q.id] === optIndex;
                  const isCorrectAnswer = qResult && qResult.correctIndex === optIndex;
                  const isWrongSelected = qResult && isSelected && !qResult.isCorrect;

                  let optionStyle =
                    "bg-zinc-950/60 border-white/[0.06] hover:bg-zinc-900 text-zinc-300";

                  if (isSelected && !result) {
                    optionStyle = "bg-zinc-800 border-indigo-500/60 text-zinc-100 ring-1 ring-indigo-500";
                  } else if (isCorrectAnswer) {
                    optionStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-medium";
                  } else if (isWrongSelected) {
                    optionStyle = "bg-rose-500/10 border-rose-500/40 text-rose-300";
                  }

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={!!result}
                      onClick={() => handleSelectOption(q.id, optIndex)}
                      className={`text-left p-3 rounded-xl border transition duration-150 flex items-center justify-between text-xs active:scale-[0.98] ${optionStyle}`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono bg-zinc-900 border border-white/[0.08] text-zinc-400">
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isCorrectAnswer && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                      {isWrongSelected && <XCircle className="h-3.5 w-3.5 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit Button */}
      {!result && (
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs rounded-xl shadow-xs transition duration-150 active:scale-[0.98] flex items-center space-x-1.5"
          >
            <span>{submitting ? "Evaluating..." : "Submit Answers"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
