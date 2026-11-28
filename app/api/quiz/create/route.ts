import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

interface QuestionInput {
  questionText: string;
  options: string[];
  correctIndex: number;
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "INSTRUCTOR") {
      return NextResponse.json({ error: "Unauthorized: Instructors only" }, { status: 403 });
    }

    const body = await request.json();
    const { courseId, title, passingScore, questions } = body;

    if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "Course ID, title, and at least 1 question are required" },
        { status: 400 }
      );
    }

    // Verify course ownership
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course || course.instructorId !== user.id) {
      return NextResponse.json({ error: "Forbidden: Not your course" }, { status: 403 });
    }

    const quiz = await prisma.quiz.create({
      data: {
        courseId,
        title,
        passingScore: passingScore ? Number(passingScore) : 70,
        questions: {
          create: questions.map((q: QuestionInput) => ({
            questionText: q.questionText,
            optionsJson: JSON.stringify(q.options),
            correctIndex: Number(q.correctIndex),
          })),
        },
      },
      include: {
        questions: true,
      },
    });

    return NextResponse.json({ quiz }, { status: 201 });
  } catch (error) {
    console.error("Create quiz error:", error);
    return NextResponse.json({ error: "Failed to create quiz" }, { status: 500 });
  }
}
