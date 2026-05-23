"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, FileText, TrendingUp, Brain } from "lucide-react";

interface Stats {
  totalStudents: number;
  totalTests: number;
  totalExams: number;
  avgAccuracy: number;
}

interface RecentTest {
  id: string;
  title: string;
  difficulty: number;
  accuracy: number;
  createdAt: string;
  subject: { name: string };
  student: { name: string };
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalTests: 0,
    totalExams: 0,
    avgAccuracy: 0,
  });
  const [recentTests, setRecentTests] = useState<RecentTest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [studentsRes, testsRes, examsRes] = await Promise.all([
          fetch("/api/students"),
          fetch("/api/tests"),
          fetch("/api/exams"),
        ]);

        const students = studentsRes.ok ? await studentsRes.json() : [];
        const tests = testsRes.ok ? await testsRes.json() : [];
        const exams = examsRes.ok ? await examsRes.json() : [];

        const completedTests = tests.filter((t: any) => t.accuracy > 0);
        const avgAccuracy =
          completedTests.length > 0
            ? completedTests.reduce((s: number, t: any) => s + t.accuracy, 0) /
              completedTests.length
            : 0;

        setStats({
          totalStudents: students.length,
          totalTests: tests.length,
          totalExams: exams.length,
          avgAccuracy,
        });
        setRecentTests(tests.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">欢迎使用智学伴侣</h1>
          <p className="text-slate-500 mt-1">AI 驱动的个性化学习评估与智能出题系统</p>
        </div>
        <a href="/test">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Brain className="w-4 h-4 mr-2" />
            开始测试
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="学生人数"
          value={stats.totalStudents}
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="测试次数"
          value={stats.totalTests}
          icon={<FileText className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="上传试卷"
          value={stats.totalExams}
          icon={<BookOpen className="w-5 h-5" />}
          color="purple"
        />
        <StatCard
          title="平均正确率"
          value={`${(stats.avgAccuracy * 100).toFixed(1)}%`}
          icon={<TrendingUp className="w-5 h-5" />}
          color="orange"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>最近测试记录</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-slate-400">加载中...</p>
          ) : recentTests.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 mb-4">暂无测试记录</p>
              <a href="/test">
                <Button>开始第一次测试</Button>
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTests.map((test) => (
                <div
                  key={test.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{test.title}</p>
                      <p className="text-sm text-slate-500">
                        {test.student.name} · {test.subject.name} · 难度{test.difficulty}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {test.accuracy > 0 ? (
                      <Badge
                        variant={
                          test.accuracy >= 0.7
                            ? "default"
                            : test.accuracy >= 0.5
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {(test.accuracy * 100).toFixed(0)}%
                      </Badge>
                    ) : (
                      <Badge variant="outline">进行中</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          </div>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
