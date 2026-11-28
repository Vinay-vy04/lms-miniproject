import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "STUDENT") {
      return NextResponse.json({ error: "Only students can submit assignments" }, { status: 403 });
    }

    const body = await request.json();
    const { assignmentId, fileName, fileData, fileSize } = body;

    if (!assignmentId || !fileName || !fileData) {
      return NextResponse.json(
        { error: "Assignment ID, file name, and file data are required" },
        { status: 400 }
      );
    }

    // Verify assignment exists and student is enrolled in course
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        course: {
          include: {
            enrollments: {
              where: { studentId: user.id },
            },
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    if (assignment.course.enrollments.length === 0) {
      return NextResponse.json(
        { error: "You must be enrolled in this course to submit assignments" },
        { status: 403 }
      );
    }

    // Check if student already submitted - if so, allow updating submission
    const existingSubmission = await prisma.submission.findFirst({
      where: {
        assignmentId,
        studentId: user.id,
      },
    });

    let submission;
    if (existingSubmission) {
      submission = await prisma.submission.update({
        where: { id: existingSubmission.id },
        data: {
          fileName,
          fileData,
          fileSize: fileSize || 0,
          submittedAt: new Date(),
          grade: null, // Reset grade on resubmission
          feedback: null,
        },
      });
    } else {
      submission = await prisma.submission.create({
        data: {
          assignmentId,
          studentId: user.id,
          fileName,
          fileData,
          fileSize: fileSize || 0,
        },
      });
    }

    return NextResponse.json({
      message: "Assignment submitted successfully!",
      submission: {
        id: submission.id,
        fileName: submission.fileName,
        submittedAt: submission.submittedAt,
      },
    });
  } catch (error) {
    console.error("Assignment submission error:", error);
    return NextResponse.json({ error: "Failed to submit assignment" }, { status: 500 });
  }
}
