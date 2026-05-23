"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, User, BookOpen, Trash2 } from "lucide-react";

interface Student {
  id: string;
  name: string;
  grade: string;
  createdAt: string;
  subjects: Subject[];
  _count: { testSessions: number };
}

interface Subject {
  id: string;
  name: string;
  textbookVersion: string;
  currentScore: number | null;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [newStudent, setNewStudent] = useState({ name: "", grade: "高一" });
  const [newSubject, setNewSubject] = useState({ name: "", textbookVersion: "", currentScore: "" });
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false);

  async function loadStudents() {
    try {
      const res = await fetch("/api/students");
      const data = await res.json();
      setStudents(data);
    } catch (e) {
      toast.error("获取学生列表失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  async function addStudent() {
    if (!newStudent.name) {
      toast.error("请输入学生姓名");
      return;
    }
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent),
      });
      if (res.ok) {
        toast.success("添加成功");
        setNewStudent({ name: "", grade: "高一" });
        setDialogOpen(false);
        loadStudents();
      } else {
        toast.error("添加失败");
      }
    } catch (e) {
      toast.error("添加失败");
    }
  }

  async function addSubject() {
    if (!newSubject.name || !newSubject.textbookVersion || !selectedStudent) {
      toast.error("请填写完整信息");
      return;
    }
    try {
      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newSubject,
          studentId: selectedStudent,
          currentScore: newSubject.currentScore ? parseFloat(newSubject.currentScore) : null,
        }),
      });
      if (res.ok) {
        toast.success("添加科目成功");
        setNewSubject({ name: "", textbookVersion: "", currentScore: "" });
        setSubjectDialogOpen(false);
        loadStudents();
      } else {
        toast.error("添加科目失败");
      }
    } catch (e) {
      toast.error("添加科目失败");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">学生管理</h1>
          <p className="text-slate-500 mt-1">管理学生信息和各科成绩</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              添加学生
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加新学生</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>姓名</Label>
                <Input
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  placeholder="请输入学生姓名"
                />
              </div>
              <div>
                <Label>年级</Label>
                <select
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={newStudent.grade}
                  onChange={(e) => setNewStudent({ ...newStudent, grade: e.target.value })}
                >
                  <option value="初一">初一</option>
                  <option value="初二">初二</option>
                  <option value="初三">初三</option>
                  <option value="高一">高一</option>
                  <option value="高二">高二</option>
                  <option value="高三">高三</option>
                </select>
              </div>
              <Button onClick={addStudent} className="w-full">
                确认添加
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-slate-400">加载中...</p>
      ) : students.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">暂无学生，请先添加</p>
            <Button onClick={() => setDialogOpen(true)}>添加学生</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <Card key={student.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{student.name}</CardTitle>
                      <p className="text-sm text-slate-500">{student.grade}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{student._count.testSessions}次测试</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {student.subjects.length === 0 ? (
                    <p className="text-sm text-slate-400">暂无科目信息</p>
                  ) : (
                    student.subjects.map((subject) => (
                      <div
                        key={subject.id}
                        className="flex items-center justify-between p-2 bg-slate-50 rounded"
                      >
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-slate-400" />
                          <span className="text-sm">{subject.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-500">{subject.textbookVersion}</span>
                          {subject.currentScore !== null && (
                            <span className="ml-2 text-sm font-medium text-blue-600">
                              {subject.currentScore}分
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <Dialog open={subjectDialogOpen && selectedStudent === student.id} onOpenChange={(open) => {
                  setSubjectDialogOpen(open);
                  if (!open) setSelectedStudent(null);
                }}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => {
                        setSelectedStudent(student.id);
                        setSubjectDialogOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      添加科目
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>为 {student.name} 添加科目</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>科目名称</Label>
                        <select
                          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                          value={newSubject.name}
                          onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                        >
                          <option value="">请选择</option>
                          <option value="语文">语文</option>
                          <option value="数学">数学</option>
                          <option value="英语">英语</option>
                          <option value="物理">物理</option>
                          <option value="化学">化学</option>
                          <option value="生物">生物</option>
                          <option value="历史">历史</option>
                          <option value="地理">地理</option>
                          <option value="政治">政治</option>
                        </select>
                      </div>
                      <div>
                        <Label>教材版本</Label>
                        <Input
                          value={newSubject.textbookVersion}
                          onChange={(e) => setNewSubject({ ...newSubject, textbookVersion: e.target.value })}
                          placeholder="如：人教版必修一"
                        />
                      </div>
                      <div>
                        <Label>当前成绩（百分制，可选）</Label>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={newSubject.currentScore}
                          onChange={(e) => setNewSubject({ ...newSubject, currentScore: e.target.value })}
                          placeholder="如：78"
                        />
                      </div>
                      <Button onClick={addSubject} className="w-full">
                        确认添加
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
