"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Brain, ChevronRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface Student {
  id: string;
  name: string;
  grade: string;
  subjects: Subject[];
}

interface Subject {
  id: string;
  name: string;
  textbookVersion: string;
  currentScore: number | null;
}

export default function TestPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [difficulty, setDifficulty] = useState<number>(3);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/students");
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
        if (data.length > 0) {
          setSelectedStudent(data[0].id);
          if (data[0].subjects.length > 0) {
            setSelectedSubject(data[0].subjects[0].id);
          }
        }
      }
    }
    load();
  }, []);

  const currentStudent = students.find((s) => s.id === selectedStudent);
  const currentSubject = currentStudent?.subjects.find((s) => s.id === selectedSubject);

  async function generateTest() {
    if (!selectedStudent || !selectedSubject) {
      toast.error("请选择学生和科目");
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudent,
          subjectId: selectedSubject,
          difficulty,
          count: questionCount,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "出题失败");
      }

      const test = await res.json();
      toast.success("测试生成成功！");
      router.push(`/test/${test.id}`);
    } catch (error: any) {
      toast.error(error.message || "出题失败");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-800">开始测试</h1>
        <p className="text-slate-500 mt-1">AI 将根据学生水平生成自适应难度的选择题</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>选择学生与科目</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">学生</label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              value={selectedStudent}
              onChange={(e) => {
                setSelectedStudent(e.target.value);
                const student = students.find((s) => s.id === e.target.value);
                if (student?.subjects.length) {
                  setSelectedSubject(student.subjects[0].id);
                } else {
                  setSelectedSubject("");
                }
              }}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.grade})
                </option>
              ))}
            </select>
          </div>

          {currentStudent && (
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-2">科目</label>
              {currentStudent.subjects.length === 0 ? (
                <div className="p-3 bg-amber-50 rounded-md text-sm text-amber-700">
                  该学生暂无科目，请先 <a href="/students" className="underline">添加科目</a>
                </div>
              ) : (
                <select
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  {currentStudent.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.textbookVersion})
                      {s.currentScore ? ` - ${s.currentScore}分` : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {currentSubject && (
        <Card>
          <CardHeader>
            <CardTitle>测试设置</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-700">难度等级</label>
                <Badge variant="outline">{difficulty}/10</Badge>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={difficulty}
                onChange={(e) => setDifficulty(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>基础</span>
                <span>中等</span>
                <span>高考</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-700">题目数量</label>
                <Badge variant="outline">{questionCount}题</Badge>
              </div>
              <input
                type="range"
                min="3"
                max="15"
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>3题</span>
                <span>9题</span>
                <span>15题</span>
              </div>
            </div>

            <Button
              onClick={generateTest}
              disabled={generating || !selectedSubject}
              className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  AI 出题中...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5 mr-2" />
                  生成测试
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
