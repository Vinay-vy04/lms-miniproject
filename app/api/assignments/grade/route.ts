import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "INSTRUCTOR") {
      return NextResponse.json({ error: "Unauthorized: Instructors only" }, { status: 403 });
    }

    const body = await request.json();
    const { submissionId, grade, feedback } = body;

    if (!submissionId || grade === undefined) {
      return NextResponse.json(
        { error: "Submission ID and grade are required" },
        { status: 400 }
      );
    }

    // Verify submission belongs to a course created by this instructor
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: { course: true },
        },
      },
    });

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    if (submission.assignment.course.instructorId !== user.id) {
      return NextResponse.json({ error: "Forbidden: Not your course submission" }, { status: 403 });
    }

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        grade: Number(grade),
        feedback: feedback || null,
      },
    });

    return NextResponse.json({ message: "Graded successfully", submission: updated });
  } catch (error) {
    console.error("Grade submission error:", error);
    return NextResponse.json({ error: "Failed to grade submission" }, { status: 500 });
  }
}
