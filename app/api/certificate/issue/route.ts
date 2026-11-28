import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { generateCertificateCode } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "STUDENT") {
      return NextResponse.json({ error: "Only students can receive certificates" }, { status: 403 });
    }

    const body = await request.json();
    const { courseId } = body;

    if (!courseId) {
      return NextResponse.json({ error: "Course ID is required" }, { status: 400 });
    }

    // Check if certificate already issued
    const existing = await prisma.certificate.findFirst({
      where: {
        studentId: user.id,
        courseId,
      },
      include: {
        course: { select: { title: true } },
        student: { select: { name: true } },
      },
    });

    if (existing) {
      return NextResponse.json({ certificate: existing, message: "Certificate already issued" });
    }

    // Verify course & enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: user.id,
          courseId,
        },
      },
      include: {
        course: {
          include: {
            quizzes: {
              include: {
                attempts: {
                  where: { studentId: user.id, passed: true },
                },
              },
            },
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "You are not enrolled in this course" }, { status: 403 });
    }

    // Check if course has quizzes, and if so, whether the student passed at least one
    const hasQuizzes = enrollment.course.quizzes.length > 0;
    const passedAnyQuiz = enrollment.course.quizzes.some((q) => q.attempts.length > 0);

    if (hasQuizzes && !passedAnyQuiz && !enrollment.completed) {
      return NextResponse.json(
        { error: "You must pass the course assessment quiz before claiming your certificate" },
        { status: 400 }
      );
    }

    const certificateCode = generateCertificateCode();

    const certificate = await prisma.certificate.create({
      data: {
        certificateCode,
        studentId: user.id,
        courseId,
      },
      include: {
        course: { select: { title: true } },
        student: { select: { name: true } },
      },
    });

    // Mark enrollment as completed if not already
    await prisma.enrollment.update({
      where: {
        studentId_courseId: {
          studentId: user.id,
          courseId,
        },
      },
      data: { completed: true },
    });

    return NextResponse.json({
      certificate,
      message: "Congratulations! Your Certificate of Completion has been generated.",
    });
  } catch (error) {
    console.error("Issue certificate error:", error);
    return NextResponse.json({ error: "Failed to issue certificate" }, { status: 500 });
  }
}
