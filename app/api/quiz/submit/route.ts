import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

interface AnswerSubmission {
  questionId: string;
  selectedIndex: number;
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "STUDENT") {
      return NextResponse.json({ error: "Only students can take quizzes" }, { status: 403 });
    }

    const body = await request.json();
    const { quizId, answers } = body as { quizId: string; answers: AnswerSubmission[] };

    if (!quizId || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Quiz ID and answers array are required" }, { status: 400 });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
        course: {
          include: {
            enrollments: {
              where: { studentId: user.id },
            },
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    if (quiz.course.enrollments.length === 0) {
      return NextResponse.json(
        { error: "You must be enrolled in this course to take this quiz" },
        { status: 403 }
      );
    }

    const totalQuestions = quiz.questions.length;
    if (totalQuestions === 0) {
      return NextResponse.json({ error: "This quiz has no questions" }, { status: 400 });
    }

    let correctCount = 0;
    const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedIndex]));

    const results = quiz.questions.map((q) => {
      const selected = answerMap.get(q.id);
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        selected,
        correctIndex: q.correctIndex,
        isCorrect,
      };
    });

    const score = Math.round((correctCount / totalQuestions) * 100);
    const passed = score >= quiz.passingScore;

    // Record the attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId,
        studentId: user.id,
        score,
        passed,
      },
    });

    // If passed, mark enrollment as completed
    if (passed) {
      await prisma.enrollment.updateMany({
        where: {
          studentId: user.id,
          courseId: quiz.courseId,
        },
        data: {
          completed: true,
        },
      });
    }

    return NextResponse.json({
      attemptId: attempt.id,
      score,
      passed,
      passingScore: quiz.passingScore,
      correctCount,
      totalQuestions,
      results,
    });
  } catch (error) {
    console.error("Quiz submission error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
