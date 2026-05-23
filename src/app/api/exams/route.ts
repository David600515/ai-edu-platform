import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    const exams = await prisma.examUpload.findMany({
      where: studentId ? { studentId } : {},
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(exams);
  } catch (error) {
    return NextResponse.json({ error: "获取试卷失败" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, fileName, fileContent, subject, grade, studentId } = body;

    if (!title || !subject || !studentId) {
      return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
    }

    const exam = await prisma.examUpload.create({
      data: {
        title,
        fileName: fileName || title,
        fileContent: fileContent || null,
        subject,
        grade,
        studentId,
      },
    });

    return NextResponse.json(exam, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "上传试卷失败" }, { status: 500 });
  }
}
