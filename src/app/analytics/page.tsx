"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { TrendingUp, Brain, Loader2, User } from "lucide-react";

interface Student {
  id: string;
  name: string;
  grade: string;
  subjects: Array<{
    id: string;
    name: string;
    currentScore: number | null;
  }>;
}

interface TestSession {
  id: string;
  title: string;
  difficulty: number;
  accuracy: number;
  obtainedScore: number;
  totalScore: number;
  createdAt: string;
  subject: { name: string };
}

export default function AnalyticsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [tests, setTests] = useState<TestSession[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [evaluation, setEvaluation] = useState<string>("");
  const [evaluating, setEvaluating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [sRes, tRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/tests"),
      ]);
      if (sRes.ok) {
        const s = await sRes.json();
        setStudents(s);
        if (s.length > 0) setSelectedStudent(s[0].id);
      }
      if (tRes.ok) {
        setTests(await tRes.json());
      }
      setLoading(false);
    }
    load();
  }, []);

  async function runEvaluation() {
    if (!selectedStudent) {
      toast.error("请选择学生");
      return;
    }
    setEvaluating(true);
    try {
      const res = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: selectedStudent }),
      });
      if (!res.ok) throw new Error("评估失败");
      const data = await res.json();
      setEvaluation(data.evaluation);
    } catch (e: any) {
      toast.error(e.message || "评估失败");
    } finally {
      setEvaluating(false);
    }
  }

  const studentTests = tests.filter((t) => {
    const student = students.find((s) => s.id === selectedStudent);
    return student ? true : false;
  });

  const student = students.find((s) => s.id === selectedStudent);
  const studentFilteredTests = tests.filter((t) =>
    student ? t.id : false
  );

  const subjectStats: Record<string, { tests: number; avgAccuracy: number; avgDifficulty: number }> = {};
  tests.forEach((t) => {
    if (!subjectStats[t.subject.name]) {
      subjectStats[t.subject.name] = { tests: 0, avgAccuracy: 0, avgDifficulty: 0 };
    }
    const s = subjectStats[t.subject.name];
    s.tests++;
    s.avgAccuracy += t.accuracy;
    s.avgDifficulty += t.difficulty;
  });
  Object.keys(subjectStats).forEach((k) => {
    const s = subjectStats[k];
    s.avgAccuracy /= s.tests;
    s.avgDifficulty /= s.tests;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">成绩分析</h1>
        <p className="text-slate-500 mt-1">查看学习进度和 AI 评估报告</p>
      </div>

      <Card>
        <CardContent className="py-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-slate-400" />
              <select
                className="h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={selectedStudent}
                onChange={(e) => {
                  setSelectedStudent(e.target.value);
                  setEvaluation("");
                }}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.grade})
                  </option>
                ))}
              </select>
            </div>
            <Button
              onClick={runEvaluation}
              disabled={evaluating || !selectedStudent}
            >
              {evaluating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  AI 评估中...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  AI 智能评估
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {evaluation && (
        <Card className="border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-blue-600" />
              AI 评估报告
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-slate max-w-none whitespace-pre-wrap text-sm leading-relaxed">
              {evaluation}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">各科测试统计</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.keys(subjectStats).length === 0 ? (
              <p className="text-slate-400 text-sm">暂无数据</p>
            ) : (
              Object.entries(subjectStats).map(([subject, stats]) => (
                <div key={subject}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium">{subject}</span>
                    <span className="text-slate-500">{stats.tests} 次测试</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={stats.avgAccuracy * 100} className="h-2 flex-1" />
                    <span className="text-sm font-medium w-12 text-right">
                      {(stats.avgAccuracy * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    平均难度: {stats.avgDifficulty.toFixed(1)}/10
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">难度趋势</CardTitle>
          </CardHeader>
          <CardContent>
            {tests.length === 0 ? (
              <p className="text-slate-400 text-sm">暂无数据</p>
            ) : (
              <div className="space-y-3">
                {tests.slice(0, 10).map((t) => (
                  <div key={t.id} className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 w-16 shrink-0">
                      {new Date(t.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                    <Progress value={t.difficulty * 10} className="h-2 flex-1" />
                    <span className="text-xs w-8 text-right">Lv.{t.difficulty}</span>
                    {t.accuracy > 0 && (
                      <Badge
                        variant={t.accuracy >= 0.7 ? "default" : "secondary"}
                        className="text-xs shrink-0"
                      >
                        {(t.accuracy * 100).toFixed(0)}%
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {student && student.subjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">科目成绩概览</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {student.subjects.map((subj) => (
                <div key={subj.id} className="p-3 bg-slate-50 rounded-lg text-center">
                  <p className="text-sm font-medium">{subj.name}</p>
                  {subj.currentScore !== null ? (
                    <>
                      <p className="text-2xl font-bold text-blue-600 mt-1">
                        {subj.currentScore}
                      </p>
                      <p className="text-xs text-slate-400">分</p>
                    </>
                  ) : (
                    <p className="text-sm text-slate-400 mt-2">未录入</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
