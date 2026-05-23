"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { CheckCircle, XCircle, Clock, ArrowLeft, Send } from "lucide-react";

interface Question {
  id: string;
  content: string;
  options: string;
  correctAnswer: string;
  explanation: string;
  difficulty: number;
  userAnswer: string | null;
  isCorrect: boolean | null;
}

interface TestSession {
  id: string;
  title: string;
  difficulty: number;
  totalScore: number;
  obtainedScore: number;
  accuracy: number;
  questions: Question[];
  subject: { name: string };
  student: { name: string };
}

export default function TestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.id as string;

  const [test, setTest] = useState<TestSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadTest() {
      try {
        const res = await fetch(`/api/tests/${testId}`);
        if (!res.ok) throw new Error("获取测试失败");
        const data = await res.json();
        setTest(data);

        const existingAnswers: Record<string, string> = {};
        data.questions.forEach((q: Question) => {
          if (q.userAnswer) existingAnswers[q.id] = q.userAnswer;
        });
        setAnswers(existingAnswers);

        if (data.accuracy > 0) {
          setSubmitted(true);
        }
      } catch (e) {
        toast.error("加载测试失败");
      } finally {
        setLoading(false);
      }
    }
    loadTest();
  }, [testId]);

  async function submitAnswers() {
    if (Object.keys(answers).length === 0) {
      toast.error("请至少回答一道题");
      return;
    }

    setSubmitting(true);
    try {
      const answerArray = Object.entries(answers).map(([questionId, userAnswer]) => ({
        questionId,
        userAnswer,
      }));

      const res = await fetch(`/api/tests/${testId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answerArray }),
      });

      if (!res.ok) throw new Error("提交失败");

      const updated = await res.json();
      setTest(updated);
      setSubmitted(true);
      toast.success("提交成功！");
    } catch (e) {
      toast.error("提交失败");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!test) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">测试不存在</p>
        <Button onClick={() => router.push("/test")} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回
        </Button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progress = test.questions.length > 0 ? (answeredCount / test.questions.length) * 100 : 0;

  const parsedQuestions = test.questions.map((q) => ({
    ...q,
    parsedOptions: (() => {
      try {
        return JSON.parse(q.options);
      } catch {
        return q.options.split(",").map((o: string) => o.trim());
      }
    })(),
  }));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.push("/test")}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">{test.title}</h1>
          <p className="text-sm text-slate-500">
            {test.student.name} · {test.subject.name} · 难度{test.difficulty}
          </p>
        </div>
      </div>

      {!submitted && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-500">
                已答 {answeredCount}/{test.questions.length} 题
              </span>
              <span className="text-blue-600 font-medium">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>
      )}

      {submitted && (
        <Card className={test.accuracy >= 0.7 ? "border-green-300" : test.accuracy >= 0.5 ? "border-yellow-300" : "border-red-300"}>
          <CardContent className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">测试成绩</p>
                <p className="text-3xl font-bold text-slate-800">
                  {test.obtainedScore}/{test.totalScore} 分
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">正确率</p>
                <p
                  className={`text-3xl font-bold ${
                    test.accuracy >= 0.7
                      ? "text-green-600"
                      : test.accuracy >= 0.5
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                >
                  {(test.accuracy * 100).toFixed(1)}%
                </p>
              </div>
            </div>
            {test.accuracy >= 0.7 ? (
              <p className="text-green-600 text-sm mt-2">表现不错！下次将增加难度。</p>
            ) : test.accuracy >= 0.5 ? (
              <p className="text-yellow-600 text-sm mt-2">还有提升空间，请查看解析复习。</p>
            ) : (
              <p className="text-red-600 text-sm mt-2">需要加强基础，建议回顾知识点。</p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {parsedQuestions.map((q, idx) => (
          <Card key={q.id} className={submitted ? (q.isCorrect ? "border-green-200" : "border-red-200") : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5 shrink-0">
                  第{idx + 1}题
                </Badge>
                <div className="flex-1">
                  <p className="text-slate-800 leading-relaxed">{q.content}</p>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    难度 {q.difficulty}/10
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {q.parsedOptions.map((option: string, optIdx: number) => {
                const letter = String.fromCharCode(65 + optIdx);
                const isSelected = answers[q.id] === letter;
                const isCorrect = q.correctAnswer === letter;

                let btnClass = "w-full text-left px-4 py-3 rounded-lg border text-sm transition-all ";
                if (submitted) {
                  if (isCorrect) {
                    btnClass += "bg-green-50 border-green-300 text-green-800";
                  } else if (isSelected && !isCorrect) {
                    btnClass += "bg-red-50 border-red-300 text-red-800";
                  } else {
                    btnClass += "bg-slate-50 border-slate-200 text-slate-500";
                  }
                } else {
                  btnClass += isSelected
                    ? "bg-blue-50 border-blue-400 text-blue-800"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50";
                }

                return (
                  <button
                    key={optIdx}
                    className={btnClass}
                    onClick={() => {
                      if (!submitted) {
                        setAnswers({ ...answers, [q.id]: letter });
                      }
                    }}
                    disabled={submitted}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-white border border-current flex items-center justify-center text-xs font-medium shrink-0">
                        {letter}
                      </span>
                      <span>{option.replace(/^[A-D]\.\s*/, "")}</span>
                      {submitted && isCorrect && (
                        <CheckCircle className="w-5 h-5 text-green-600 ml-auto shrink-0" />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-red-600 ml-auto shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}

              {submitted && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-800 mb-1">解析</p>
                  <p className="text-sm text-blue-700 leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {!submitted && (
        <div className="flex justify-center pb-8">
          <Button
            onClick={submitAnswers}
            disabled={submitting || answeredCount === 0}
            className="h-12 px-8 text-lg"
          >
            {submitting ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                提交中...
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                提交答案 ({answeredCount}/{test.questions.length})
              </>
            )}
          </Button>
        </div>
      )}

      {submitted && (
        <div className="flex justify-center gap-4 pb-8">
          <Button variant="outline" onClick={() => router.push("/test")}>
            再来一题
          </Button>
          <Button onClick={() => router.push("/analytics")}>查看分析</Button>
        </div>
      )}
    </div>
  );
}
