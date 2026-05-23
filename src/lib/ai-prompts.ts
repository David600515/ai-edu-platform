export const SYSTEM_PROMPTS = {
  generateQuestions: `你是一位经验丰富的高中教师，擅长根据学生水平精准出题。你必须严格按照 JSON 格式返回，不要添加任何额外的文本说明。`,

  evaluateStudent: `你是一位资深教育专家，擅长分析学生学业水平并给出详细评估报告。`,
};

export function buildGeneratePrompt(params: {
  subject: string;
  textbookVersion: string;
  grade: string;
  difficulty: number;
  count: number;
  recentScores: string;
  historicalAccuracy: number;
  examContent?: string;
}) {
  const { subject, textbookVersion, grade, difficulty, count, recentScores, historicalAccuracy, examContent } = params;

  return [
    { role: "system" as const, content: SYSTEM_PROMPTS.generateQuestions },
    {
      role: "user" as const,
      content: `请为以下学生生成选择题测试。

学生信息：
- 年级：${grade}
- 科目：${subject}
- 教材版本：${textbookVersion}
- 历史答题正确率：${(historicalAccuracy * 100).toFixed(1)}%
- 近期成绩：${recentScores || "暂无记录"}
- 当前难度等级：${difficulty}/10（10为高考难度）
${examContent ? `- 近期试卷内容：\n${examContent}` : ""}

要求：
1. 生成 ${count} 道选择题，每题4个选项
2. 题目难度等级严格控制在 ${difficulty}/10
3. 根据学生历史正确率${historicalAccuracy > 0.7 ? "偏高，请适当提升难度" : historicalAccuracy < 0.5 ? "偏低，请降低难度" : "适中，保持当前难度"}，目标正确率约70%
4. 选项要有一定迷惑性，不能太简单
5. 每道题必须有详细解析
6. 题目内容要符合${textbookVersion}教材和${grade}年级的知识范围

必须返回以下严格 JSON 格式，不要添加任何其他文字：
{
  "questions": [
    {
      "content": "题目内容",
      "options": ["A. 选项1", "B. 选项2", "C. 选项3", "D. 选项4"],
      "correctAnswer": "A",
      "explanation": "详细解析",
      "difficulty": ${difficulty}
    }
  ]
}`,
    },
  ];
}

export function buildEvaluatePrompt(params: {
  studentName: string;
  grade: string;
  subjects: Array<{ name: string; currentScore?: number | null }>;
  recentTests: Array<{ subject: string; accuracy: number; difficulty: number }>;
}) {
  const { studentName, grade, subjects, recentTests } = params;

  return [
    { role: "system" as const, content: SYSTEM_PROMPTS.evaluateStudent },
    {
      role: "user" as const,
      content: `请对以下学生进行学业水平评估。

学生：${studentName}
年级：${grade}

各科情况：
${subjects.map((s) => `- ${s.name}: ${s.currentScore ? `当前成绩 ${s.currentScore}分` : "暂无成绩"}`).join("\n")}

近期测试情况：
${recentTests.length > 0
        ? recentTests
            .map(
              (t) =>
                `- ${t.subject}: 正确率 ${(t.accuracy * 100).toFixed(1)}%, 难度等级 ${t.difficulty}/10`
            )
            .join("\n")
        : "暂无测试记录"}

请提供：
1. 整体学业水平评估（优秀/良好/中等/需加强）
2. 各科强弱分析
3. 具体薄弱知识点
4. 学习建议和改进方案
5. 推荐的学习路径和目标
6. 预估高考可达水平（如果有足够数据）

请用中文输出结构化评估报告。`,
    },
  ];
}
