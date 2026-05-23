import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      include: {
        subjects: true,
        _count: { select: { testSessions: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(students);
  } catch (error) {
    return NextResponse.json({ error: "获取学生列表失败" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, grade } = body;

    if (!name || !grade) {
      return NextResponse.json({ error: "姓名和年级不能为空" }, { status: 400 });
    }

    const student = await prisma.student.create({
      data: { name, grade },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "创建学生失败" }, { status: 500 });
  }
}
