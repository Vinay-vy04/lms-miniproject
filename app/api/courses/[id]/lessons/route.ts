import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

function formatVideoEmbed(url?: string): string | undefined {
  if (!url) return undefined;
  const youtubeWatchRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/i;
  const match = url.match(youtubeWatchRegex);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return url;
}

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
      include: { lessons: true },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (course.instructorId !== user.id) {
      return NextResponse.json({ error: "Forbidden: Not your course" }, { status: 403 });
    }

    const body = await request.json();
    const { title, videoUrl, content, resourceUrl } = body;

    if (!title) {
      return NextResponse.json({ error: "Lesson title is required" }, { status: 400 });
    }

    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        title,
        videoUrl: formatVideoEmbed(videoUrl),
        content: content || "",
        resourceUrl: resourceUrl || "",
        order: course.lessons.length + 1,
      },
    });

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (error) {
    console.error("Create lesson error:", error);
    return NextResponse.json({ error: "Failed to create lesson" }, { status: 500 });
  }
}
