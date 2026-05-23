"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Upload, FileText, Loader2 } from "lucide-react";

interface Student {
  id: string;
  name: string;
  grade: string;
}

interface Exam {
  id: string;
  title: string;
  subject: string;
  grade: string;
  createdAt: string;
}

export default function UploadPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    studentId: "",
    subject: "",
    grade: "",
    fileName: "",
    fileContent: "",
  });

  useEffect(() => {
    async function load() {
      const [sRes, eRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/exams"),
      ]);
      if (sRes.ok) {
        const s = await sRes.json();
        setStudents(s);
        if (s.length > 0) {
          setForm((f) => ({ ...f, studentId: s[0].id, grade: s[0].grade }));
        }
      }
      if (eRes.ok) setExams(await eRes.json());
      setLoading(false);
    }
    load();
  }, []);

  async function handleUpload() {
    if (!form.title || !form.studentId || !form.subject) {
      toast.error("请填写完整信息");
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("上传失败");

      toast.success("试卷上传成功！AI 将参考这些试卷出题");
      setForm({ ...form, title: "", fileName: "", fileContent: "" });

      const eRes = await fetch("/api/exams");
      if (eRes.ok) setExams(await eRes.json());
    } catch (e) {
      toast.error("上传失败");
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setForm({ ...form, fileName: file.name });

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm((f) => ({
          ...f,
          fileContent: ev.target?.result as string,
        }));
      };
      reader.readAsDataURL(file);
    } else if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm((f) => ({
          ...f,
          fileContent: ev.target?.result as string,
        }));
      };
      reader.readAsText(file);
    } else {
      toast.info("该文件类型将仅保存文件名，AI 目前只支持解析文本内容");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">上传试卷</h1>
        <p className="text-slate-500 mt-1">
          上传近期试卷，AI 将分析试卷内容用于出题参考
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>上传新试卷</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>试卷名称</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="如：2025年3月月考"
            />
          </div>

          <div>
            <Label>所属学生</Label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              value={form.studentId}
              onChange={(e) => {
                const student = students.find((s) => s.id === e.target.value);
                setForm({
                  ...form,
                  studentId: e.target.value,
                  grade: student?.grade || "",
                });
              }}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.grade})
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>科目</Label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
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
            <Label>试卷内容（可选，文本或图片）</Label>
            <div className="mt-2">
              <input
                type="file"
                accept=".txt,.jpg,.jpeg,.png,.gif"
                onChange={handleFileChange}
                className="block w-full text-sm text-slate-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-lg file:border-0
                  file:text-sm file:font-medium
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100"
              />
            </div>
            {form.fileName && (
              <p className="text-sm text-slate-500 mt-2">
                已选择: {form.fileName}
              </p>
            )}
          </div>

          <div>
            <Label>或手动粘贴试卷内容</Label>
            <Textarea
              value={form.fileContent}
              onChange={(e) => setForm({ ...form, fileContent: e.target.value })}
              placeholder="粘贴试卷文字内容，AI 将据此分析学生的知识薄弱点..."
              rows={6}
            />
          </div>

          <Button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                上传中...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                上传试卷
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>已上传试卷</CardTitle>
        </CardHeader>
        <CardContent>
          {exams.length === 0 ? (
            <p className="text-slate-400 text-sm">暂无上传记录</p>
          ) : (
            <div className="space-y-2">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm font-medium">{exam.title}</p>
                      <p className="text-xs text-slate-500">
                        {exam.subject} · {exam.grade} ·{" "}
                        {new Date(exam.createdAt).toLocaleDateString("zh-CN")}
                      </p>
                    </div>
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
