// Comprehensive End-to-End Self-Healing Audit for LMSPro
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

async function runComprehensiveAudit() {
  console.log("🚀 Starting Comprehensive End-to-End LMS Audit on:", BASE_URL);
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Check Homepage
    const homeRes = await fetch(`${BASE_URL}/`);
    assert(homeRes.status === 200, "Homepage returns 200 OK");

    // 2. Login Instructor
    const instLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "instructor@college.edu", password: "password123" }),
    });
    assert(instLogin.status === 200, "Instructor login succeeds");
    const instCookie = instLogin.headers.get("set-cookie");

    // 3. Login Student
    const studLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "student@college.edu", password: "password123" }),
    });
    assert(studLogin.status === 200, "Student login succeeds");
    const studCookie = studLogin.headers.get("set-cookie");
    const studUser = (await studLogin.json()).user;

    // 4. Instructor creates a new course
    const newCourseRes = await fetch(`${BASE_URL}/api/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: instCookie },
      body: JSON.stringify({
        title: "Advanced Cloud Architecture & Docker",
        category: "Cloud Computing",
        description: "Hands-on guide to containerization and cloud infrastructure.",
        thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97",
      }),
    });
    assert(newCourseRes.status === 201, "Instructor successfully creates a new course");
    const newCourse = (await newCourseRes.json()).course;

    // 5. Instructor adds a lesson
    const newLessonRes = await fetch(`${BASE_URL}/api/courses/${newCourse.id}/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: instCookie },
      body: JSON.stringify({
        title: "Lesson 1: Container Fundamentals",
        videoUrl: "https://www.youtube.com/watch?v=fqMOX6JJhGo",
        content: "Understanding Docker images and containers.",
      }),
    });
    assert(newLessonRes.status === 201, "Instructor adds video lecture to course");

    // 6. Instructor adds an assignment
    const newAssignRes = await fetch(`${BASE_URL}/api/courses/${newCourse.id}/assignments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: instCookie },
      body: JSON.stringify({
        title: "Dockerizing a Next.js Application",
        instructions: "Write a multi-stage Dockerfile and test local build.",
        maxPoints: 100,
      }),
    });
    assert(newAssignRes.status === 201, "Instructor creates assignment for course");
    const assignment = (await newAssignRes.json()).assignment;

    // 7. Instructor adds a quiz
    const newQuizRes = await fetch(`${BASE_URL}/api/quiz/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: instCookie },
      body: JSON.stringify({
        courseId: newCourse.id,
        title: "Container Assessment",
        passingScore: 70,
        questions: [
          {
            questionText: "What command builds a Docker image from a Dockerfile?",
            options: ["docker run", "docker build", "docker push", "docker compose"],
            correctIndex: 1,
          },
          {
            questionText: "Which instruction specifies the starting parent image in a Dockerfile?",
            options: ["FROM", "RUN", "CMD", "WORKDIR"],
            correctIndex: 0,
          },
        ],
      }),
    });
    assert(newQuizRes.status === 201, "Instructor creates assessment quiz with MCQs");
    const quiz = (await newQuizRes.json()).quiz;

    // 8. Student enrolls in the new course
    const enrollRes = await fetch(`${BASE_URL}/api/courses/${newCourse.id}/enroll`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: studCookie },
    });
    assert(enrollRes.status === 201 || enrollRes.status === 200, "Student successfully enrolls in course");

    // 9. Student submits assignment file (Base64 data URL)
    const submitAssignRes = await fetch(`${BASE_URL}/api/assignments/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: studCookie },
      body: JSON.stringify({
        assignmentId: assignment.id,
        fileName: "dockerfile_solution.zip",
        fileData: "data:application/zip;base64,UEsDBBQAAAAIA...",
        fileSize: 1024,
      }),
    });
    assert(submitAssignRes.status === 200, "Student submits assignment file");
    const submissionId = (await submitAssignRes.json()).submission.id;

    // 10. Instructor grades the student submission
    const gradeRes = await fetch(`${BASE_URL}/api/assignments/grade`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: instCookie },
      body: JSON.stringify({
        submissionId,
        grade: 95,
        feedback: "Outstanding Dockerfile implementation with multi-stage caching.",
      }),
    });
    assert(gradeRes.status === 200, "Instructor successfully grades submission and adds feedback");

    // 11. Student takes quiz and scores 100%
    const quizSubmitRes = await fetch(`${BASE_URL}/api/quiz/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: studCookie },
      body: JSON.stringify({
        quizId: quiz.id,
        answers: [
          { questionId: quiz.questions[0].id, selectedIndex: 1 },
          { questionId: quiz.questions[1].id, selectedIndex: 0 },
        ],
      }),
    });
    const quizResult = await quizSubmitRes.json();
    assert(quizSubmitRes.status === 200 && quizResult.passed === true, "Student passes quiz with 100% score");

    // 12. Student claims Certificate of Completion
    const certRes = await fetch(`${BASE_URL}/api/certificate/issue`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: studCookie },
      body: JSON.stringify({ courseId: newCourse.id }),
    });
    assert(certRes.status === 200, "Student successfully generates verified Certificate of Completion");
    const certificate = (await certRes.json()).certificate;

    // 13. Public Verification page check
    const verifyRes = await fetch(`${BASE_URL}/verify/${certificate.certificateCode}`);
    assert(verifyRes.status === 200, "Public certificate verification page renders 200 OK");
    const verifyHtml = await verifyRes.text();
    assert(verifyHtml.includes(studUser.name), "Verification page confirms recipient name");
    assert(
      verifyHtml.includes(newCourse.title) || verifyHtml.includes(newCourse.title.replace("&", "&amp;")),
      "Verification page confirms course title"
    );

    // 14. Direct GET /api/courses/.../enroll redirects cleanly to course page
    const directGetEnroll = await fetch(`${BASE_URL}/api/courses/${newCourse.id}/enroll`, {
      redirect: "manual",
    });
    assert(directGetEnroll.status === 307 || directGetEnroll.status === 302, "Direct GET to /enroll redirects cleanly");

    console.log("\n===========================================");
    console.log(`🏁 Full System Verification: ${passed} Passed, ${failed} Failed`);
    console.log("===========================================");

    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error("Audit failure:", err);
    process.exit(1);
  }
}

runComprehensiveAudit();
