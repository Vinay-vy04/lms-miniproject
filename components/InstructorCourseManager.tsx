"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Video,
  Plus,
  FileText,
  Award,
  Layers,
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  videoUrl?: string | null;
  content?: string | null;
  resourceUrl?: string | null;
  order: number;
}

interface Assignment {
  id: string;
  title: string;
  instructions: string;
  dueDate?: Date | string | null;
  maxPoints: number;
}

interface Quiz {
  id: string;
  title: string;
  passingScore: number;
  questions: Array<{
    id: string;
    questionText: string;
  }>;
}

interface Props {
  course: {
    id: string;
    title: string;
    lessons: Lesson[];
    assignments: Assignment[];
    quizzes: Quiz[];
  };
}

export default function InstructorCourseManager({ course }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"lessons" | "assignments" | "quiz">("lessons");

  // Lesson Form State
  const [lessonTitle, setLessonTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [addingLesson, setAddingLesson] = useState(false);

  // Assignment Form State
  const [assignTitle, setAssignTitle] = useState("");
  const [assignInstructions, setAssignInstructions] = useState("");
  const [assignDueDate, setAssignDueDate] = useState("");
  const [assignMaxPoints, setAssignMaxPoints] = useState("100");
  const [addingAssign, setAddingAssign] = useState(false);

  // Quiz Form State
  const [quizTitle, setQuizTitle] = useState("");
  const [passingScore, setPassingScore] = useState("75");
  const [q1Text, setQ1Text] = useState("");
  const [q1Opts, setQ1Opts] = useState(["", "", "", ""]);
  const [q1Correct, setQ1Correct] = useState(0);
  const [addingQuiz, setAddingQuiz] = useState(false);

  // Handlers
  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle) return;
    setAddingLesson(true);

    try {
      const res = await fetch(`/api/courses/${course.id}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: lessonTitle,
          videoUrl,
          content: lessonContent,
          resourceUrl,
        }),
      });

      if (res.ok) {
        setLessonTitle("");
        setVideoUrl("");
        setLessonContent("");
        setResourceUrl("");
        router.refresh();
      } else {
        alert("Failed to add lesson");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingLesson(false);
    }
  };

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle || !assignInstructions) return;
    setAddingAssign(true);

    try {
      const res = await fetch(`/api/courses/${course.id}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: assignTitle,
          instructions: assignInstructions,
          dueDate: assignDueDate || null,
          maxPoints: Number(assignMaxPoints),
        }),
      });

      if (res.ok) {
        setAssignTitle("");
        setAssignInstructions("");
        setAssignDueDate("");
        router.refresh();
      } else {
        alert("Failed to add assignment");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingAssign(false);
    }
  };

  const handleAddQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTitle || !q1Text || q1Opts.some((o) => !o.trim())) {
      alert("Please enter quiz title and question with all 4 options.");
      return;
    }
    setAddingQuiz(true);

    try {
      const res = await fetch(`/api/quiz/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          title: quizTitle,
          passingScore: Number(passingScore),
          questions: [
            {
              questionText: q1Text,
              options: q1Opts,
              correctIndex: q1Correct,
            },
          ],
        }),
      });

      if (res.ok) {
        setQuizTitle("");
        setQ1Text("");
        setQ1Opts(["", "", "", ""]);
        router.refresh();
      } else {
        alert("Failed to create quiz");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingQuiz(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex border-b border-white/[0.08] space-x-6 text-xs">
        <button
          onClick={() => setActiveTab("lessons")}
          className={`pb-2.5 font-medium transition duration-150 border-b-2 flex items-center space-x-1.5 ${
            activeTab === "lessons"
              ? "border-indigo-400 text-zinc-100"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Video className="h-3.5 w-3.5" />
          <span>Lessons ({course.lessons.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("assignments")}
          className={`pb-2.5 font-medium transition duration-150 border-b-2 flex items-center space-x-1.5 ${
            activeTab === "assignments"
              ? "border-indigo-400 text-zinc-100"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Assignments ({course.assignments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("quiz")}
          className={`pb-2.5 font-medium transition duration-150 border-b-2 flex items-center space-x-1.5 ${
            activeTab === "quiz"
              ? "border-indigo-400 text-zinc-100"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Award className="h-3.5 w-3.5" />
          <span>Assessments ({course.quizzes.length})</span>
        </button>
      </div>

      {/* Tab 1: Video Lessons Manager */}
      {activeTab === "lessons" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Syllabus Sequence
            </h3>
            {course.lessons.length === 0 ? (
              <p className="text-xs text-zinc-500 p-8 bg-zinc-900/30 rounded-xl border border-dashed border-white/10 text-center font-mono">
                No lectures created. Use the form on the right to publish lessons.
              </p>
            ) : (
              <div className="space-y-2">
                {course.lessons.map((lesson, idx) => (
                  <div
                    key={lesson.id}
                    className="p-3.5 bg-zinc-900/50 rounded-xl border border-white/[0.08] flex items-center justify-between"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] font-mono text-zinc-400 w-4">{idx + 1}.</span>
                        <h4 className="text-xs font-semibold text-zinc-200">{lesson.title}</h4>
                      </div>
                      {lesson.videoUrl && (
                        <p className="text-[10px] font-mono text-zinc-400 line-clamp-1 ml-6">
                          Stream: {lesson.videoUrl}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Lesson Form */}
          <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/[0.08] h-fit space-y-3.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <Plus className="h-3.5 w-3.5 text-indigo-400" />
              <span>Add Lecture</span>
            </h3>

            <form onSubmit={handleAddLesson} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="e.g. Server Component Architecture"
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Video URL (YouTube/Direct)
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Lecture Notes
                </label>
                <textarea
                  rows={2}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Key concepts covered..."
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Supplementary Resource URL
                </label>
                <input
                  type="url"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={addingLesson}
                className="w-full py-1.5 px-3 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-lg text-xs transition duration-150 active:scale-[0.98] disabled:opacity-40"
              >
                {addingLesson ? "Adding..." : "+ Publish Lesson"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Assignments Manager */}
      {activeTab === "assignments" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Active Tasks
            </h3>
            {course.assignments.length === 0 ? (
              <p className="text-xs text-zinc-500 p-8 bg-zinc-900/30 rounded-xl border border-dashed border-white/10 text-center font-mono">
                No assignments posted. Create tasks for students to submit documents.
              </p>
            ) : (
              <div className="space-y-2">
                {course.assignments.map((assign) => (
                  <div
                    key={assign.id}
                    className="p-3.5 bg-zinc-900/50 rounded-xl border border-white/[0.08] space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-semibold text-zinc-200">{assign.title}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-zinc-800 text-zinc-300 rounded">
                        {assign.maxPoints} pts
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 line-clamp-2">{assign.instructions}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Assignment Form */}
          <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/[0.08] h-fit space-y-3.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <Plus className="h-3.5 w-3.5 text-indigo-400" />
              <span>Create Task</span>
            </h3>

            <form onSubmit={handleAddAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="e.g. Build an Authenticated Route"
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={2}
                  required
                  value={assignInstructions}
                  onChange={(e) => setAssignInstructions(e.target.value)}
                  placeholder="Submission instructions..."
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={assignDueDate}
                    onChange={(e) => setAssignDueDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                    Max Points
                  </label>
                  <input
                    type="number"
                    value={assignMaxPoints}
                    onChange={(e) => setAssignMaxPoints(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={addingAssign}
                className="w-full py-1.5 px-3 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-lg text-xs transition duration-150 active:scale-[0.98] disabled:opacity-40"
              >
                {addingAssign ? "Adding..." : "+ Create Task"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 3: Quizzes Manager */}
      {activeTab === "quiz" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Configured Assessments
            </h3>
            {course.quizzes.length === 0 ? (
              <p className="text-xs text-zinc-500 p-8 bg-zinc-900/30 rounded-xl border border-dashed border-white/10 text-center font-mono">
                No assessment created. Add questions to enable certificate unlocks.
              </p>
            ) : (
              <div className="space-y-2">
                {course.quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="p-3.5 bg-zinc-900/50 rounded-xl border border-white/[0.08] space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-semibold text-zinc-200">{quiz.title}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-zinc-800 text-indigo-400 rounded">
                        Passing: {quiz.passingScore}%
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 font-mono">
                      {quiz.questions.length} questions attached
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Quiz Form */}
          <div className="bg-zinc-900/60 p-5 rounded-2xl border border-white/[0.08] h-fit space-y-3.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center space-x-1.5">
              <Plus className="h-3.5 w-3.5 text-indigo-400" />
              <span>Create Assessment</span>
            </h3>

            <form onSubmit={handleAddQuiz} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="e.g. Midterm Evaluation"
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 placeholder-zinc-600 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                  Passing Threshold (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={passingScore}
                  onChange={(e) => setPassingScore(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 border-t border-white/[0.06] space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block">
                  Question 1
                </span>
                <input
                  type="text"
                  required
                  value={q1Text}
                  onChange={(e) => setQ1Text(e.target.value)}
                  placeholder="Question text..."
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-white/[0.08] rounded-lg text-xs text-zinc-100"
                />

                <div className="space-y-1 pt-1">
                  {q1Opts.map((opt, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={q1Correct === i}
                        onChange={() => setQ1Correct(i)}
                      />
                      <input
                        type="text"
                        required
                        value={opt}
                        onChange={(e) => {
                          const updated = [...q1Opts];
                          updated[i] = e.target.value;
                          setQ1Opts(updated);
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + i)}`}
                        className="w-full px-2 py-1 bg-zinc-950 border border-white/[0.06] rounded text-xs text-zinc-100"
                      />
                    </div>
                  ))}
                  <span className="text-[9px] font-mono text-zinc-500 block">
                    Select the radio button next to the correct answer.
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={addingQuiz}
                className="w-full py-1.5 px-3 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-lg text-xs transition duration-150 active:scale-[0.98] disabled:opacity-40"
              >
                {addingQuiz ? "Saving..." : "+ Save Assessment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
