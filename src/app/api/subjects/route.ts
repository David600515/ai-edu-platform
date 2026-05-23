import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ error: "缺少 studentId" }, { status: 400 });
    }

    const subjects = await prisma.subject.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(subjects);
  } catch (error) {
    return NextResponse.json({ error: "获取科目失败" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, textbookVersion, currentScore, studentId } = body;

    if (!name || !textbookVersion || !studentId) {
      return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
    }

    const subject = await prisma.subject.create({
      data: {
        name,
        textbookVersion,
        currentScore: currentScore ? parseFloat(currentScore) : null,
        studentId,
      },
    });

    return NextResponse.json(subject, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "创建科目失败" }, { status: 500 });
  }
}
