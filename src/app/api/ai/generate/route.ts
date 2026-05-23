import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { callClaude } from "@/lib/anthropic";
import { SYSTEM_PROMPTS, buildGeneratePrompt } from "@/lib/ai-prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentId, subjectId, difficulty: requestedDifficulty, count = 5 } = body;

    if (!studentId || !subjectId) {
      return NextResponse.json({ error: "缺少学生或科目ID" }, { status: 400 });
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        subjects: true,
        testSessions: {
          include: { questions: true },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        exams: { orderBy: { createdAt: "desc" }, take: 3 },
      },
    });

    if (!student) {
      return NextResponse.json({ error: "学生不存在" }, { status: 404 });
    }

    const subject = student.subjects.find((s) => s.id === subjectId);
    if (!subject) {
      return NextResponse.json({ error: "科目不存在" }, { status: 404 });
    }

    const recentTests = student.testSessions.filter((t) => t.subjectId === subjectId);
    const totalQuestions = recentTests.reduce((sum, t) => sum + t.questions.length, 0);
    const totalCorrect = recentTests.reduce(
      (sum, t) => sum + t.questions.filter((q) => q.isCorrect).length,
      0
    );
    const historicalAccuracy = totalQuestions > 0 ? totalCorrect / totalQuestions : 0.5;

    let difficulty = requestedDifficulty || 3;
    if (!requestedDifficulty) {
      if (historicalAccuracy > 0.8) difficulty = Math.min(difficulty + 2, 10);
      else if (historicalAccuracy < 0.5) difficulty = Math.max(difficulty - 1, 1);
    }

    const recentScores = recentTests
      .map((t) => `${t.title}: ${(t.accuracy * 100).toFixed(0)}%`)
      .join(", ");

    const examContent = student.exams
      .filter((e) => e.subject === subject.name)
      .map((e) => e.fileContent)
      .filter(Boolean)
      .join("\n---\n");

    const prompt = buildGeneratePrompt({
      subject: subject.name,
      textbookVersion: subject.textbookVersion,
      grade: student.grade,
      difficulty,
      count,
      recentScores,
      historicalAccuracy,
      examContent: examContent || undefined,
    });

    const response = await callClaude(SYSTEM_PROMPTS.generateQuestions, [prompt]);

    let questions;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]).questions;
      } else {
        questions = JSON.parse(response).questions;
      }
    } catch (e) {
      console.error("AI 返回解析失败:", response);
      return NextResponse.json({ error: "AI 返回格式错误" }, { status: 500 });
    }

    const test = await prisma.testSession.create({
      data: {
        title: `${subject.name} 自适应测试 - ${new Date().toLocaleDateString("zh-CN")}`,
        subjectId,
        studentId,
        difficulty,
        totalScore: questions.length * 10,
        obtainedScore: 0,
        accuracy: 0,
        questions: {
          create: questions.map((q: any) => ({
            content: q.content,
            options: typeof q.options === "string" ? q.options : JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            difficulty: q.difficulty || difficulty,
          })),
        },
      },
      include: { questions: true, subject: true, student: true },
    });

    return NextResponse.json(test);
  } catch (error: any) {
    console.error("AI 出题失败:", error);
    return NextResponse.json(
      { error: error.message || "AI 出题失败" },
      { status: 500 }
    );
  }
}
