import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const courseId = params.id;
  const isHtmlRequest = request.headers.get("accept")?.includes("text/html");

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      if (isHtmlRequest) {
        return NextResponse.redirect(new URL(`/login?redirect=/student/courses/${courseId}`, request.url));
      }
      return NextResponse.json(
        { error: "Authentication required. Please sign in again." },
        { status: 401 }
      );
    }

    if (user.role !== "STUDENT") {
      if (isHtmlRequest) {
        return NextResponse.redirect(new URL(`/student/courses/${courseId}`, request.url));
      }
      return NextResponse.json(
        { error: "Only student accounts can enroll in courses." },
        { status: 403 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: user.id,
          courseId,
        },
      },
    });

    if (existing) {
      if (isHtmlRequest) {
        return NextResponse.redirect(new URL(`/student/courses/${courseId}`, request.url));
      }
      return NextResponse.json({ message: "Already enrolled", enrollment: existing });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        studentId: user.id,
        courseId,
      },
    });

    if (isHtmlRequest) {
      return NextResponse.redirect(new URL(`/student/courses/${courseId}`, request.url));
    }

    return NextResponse.json({ message: "Successfully enrolled!", enrollment }, { status: 201 });
  } catch (error) {
    console.error("Enrollment error:", error);
    if (isHtmlRequest) {
      return NextResponse.redirect(new URL(`/student/courses/${courseId}`, request.url));
    }
    return NextResponse.json({ error: "Failed to enroll in course" }, { status: 500 });
  }
}

// If user navigates directly to the API URL via browser URL bar (GET request), redirect them cleanly to the course page
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  return NextResponse.redirect(new URL(`/student/courses/${params.id}`, request.url));
}
