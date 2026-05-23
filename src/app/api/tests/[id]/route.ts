import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const test = await prisma.testSession.findUnique({
      where: { id },
      include: {
        questions: true,
        subject: true,
        student: true,
      },
    });

    if (!test) {
      return NextResponse.json({ error: "测试不存在" }, { status: 404 });
    }

    return NextResponse.json(test);
  } catch (error) {
    return NextResponse.json({ error: "获取测试详情失败" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { answers } = body;

    const test = await prisma.testSession.findUnique({
      where: { id },
      include: { questions: true },
    });

    if (!test) {
      return NextResponse.json({ error: "测试不存在" }, { status: 404 });
    }

    let correctCount = 0;
    for (const answer of answers) {
      const question = test.questions.find((q) => q.id === answer.questionId);
      if (question) {
        const isCorrect = question.correctAnswer === answer.userAnswer;
        await prisma.question.update({
          where: { id: answer.questionId },
          data: {
            userAnswer: answer.userAnswer,
            isCorrect,
          },
        });
        if (isCorrect) correctCount++;
      }
    }

    const totalQuestions = test.questions.length;
    const accuracy = totalQuestions > 0 ? correctCount / totalQuestions : 0;
    const obtainedScore = Math.round(accuracy * test.totalScore);

    const updatedTest = await prisma.testSession.update({
      where: { id },
      data: {
        obtainedScore,
        accuracy,
      },
      include: { questions: true, subject: true, student: true },
    });

    return NextResponse.json(updatedTest);
  } catch (error) {
    return NextResponse.json({ error: "提交答案失败" }, { status: 500 });
  }
}
