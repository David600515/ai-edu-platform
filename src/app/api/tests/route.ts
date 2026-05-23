import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    const subjectId = searchParams.get("subjectId");

    const tests = await prisma.testSession.findMany({
      where: {
        ...(studentId ? { studentId } : {}),
        ...(subjectId ? { subjectId } : {}),
      },
      include: {
        subject: true,
        student: true,
        _count: { select: { questions: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(tests);
  } catch (error) {
    return NextResponse.json({ error: "获取测试失败" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, subjectId, studentId, difficulty, questions } = body;

    if (!title || !subjectId || !studentId || !questions?.length) {
      return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
    }

    const test = await prisma.testSession.create({
      data: {
        title,
        subjectId,
        studentId,
        difficulty: parseInt(difficulty),
        totalScore: questions.length * 10,
        obtainedScore: 0,
        accuracy: 0,
        questions: {
          create: questions.map((q: any) => ({
            content: q.content,
            options: JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            difficulty: q.difficulty,
          })),
        },
      },
      include: { questions: true },
    });

    return NextResponse.json(test, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "创建测试失败" }, { status: 500 });
  }
}
