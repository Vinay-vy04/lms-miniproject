import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "INSTRUCTOR") {
      return NextResponse.json({ error: "Unauthorized: Instructors only" }, { status: 403 });
    }

    const courseId = params.id;
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (course.instructorId !== user.id) {
      return NextResponse.json({ error: "Forbidden: Not your course" }, { status: 403 });
    }

    const body = await request.json();
    const { title, instructions, dueDate, maxPoints } = body;

    if (!title || !instructions) {
      return NextResponse.json(
        { error: "Title and instructions are required" },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.create({
      data: {
        courseId,
        title,
        instructions,
        dueDate: dueDate ? new Date(dueDate) : null,
        maxPoints: maxPoints ? Number(maxPoints) : 100,
      },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}
