import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { callDeepSeek } from "@/lib/anthropic";
import { buildEvaluatePrompt } from "@/lib/ai-prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentId } = body;

    if (!studentId) {
      return NextResponse.json({ error: "缺少学生ID" }, { status: 400 });
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        subjects: true,
        testSessions: {
          include: { questions: true, subject: true },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: "学生不存在" }, { status: 404 });
    }

    const recentTests = student.testSessions.map((t) => ({
      subject: t.subject.name,
      accuracy: t.accuracy,
      difficulty: t.difficulty,
    }));

    const messages = buildEvaluatePrompt({
      studentName: student.name,
      grade: student.grade,
      subjects: student.subjects,
      recentTests,
    });

    const evaluation = await callDeepSeek(messages);

    return NextResponse.json({ evaluation });
  } catch (error: any) {
    console.error("AI 评估失败:", error);
    return NextResponse.json(
      { error: error.message || "AI 评估失败" },
      { status: 500 }
    );
  }
}
