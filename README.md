# 智学伴侣 - AI 智能教育平台

AI 驱动的个性化学习评估与自适应出题系统。

## 功能特性

- **学生管理**：创建学生档案，记录年级、各科成绩和教材版本
- **试卷上传**：上传近期试卷（文本或图片），AI 将分析内容作为出题参考
- **AI 智能出题**：基于 Claude API，根据学生水平自适应生成选择题
- **难度自适应**：根据历史正确率动态调整题目难度，目标保持 70% 正确率
- **AI 学业评估**：综合分析学生各科表现，生成详细评估报告和学习建议
- **成绩分析**：可视化展示学习进度和难度提升趋势

## 技术栈

- **前端**：Next.js 16 + React 19 + TypeScript + Tailwind CSS + shadcn/ui
- **后端**：Next.js API Routes + Prisma ORM
- **数据库**：SQLite（开发）/ 可替换为 PostgreSQL
- **AI**：Claude API (Anthropic)

## 快速开始

### 1. 克隆仓库

```bash
git clone <your-repo-url>
cd ai-edu-platform
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env` 文件并填入你的 Claude API Key：

```bash
cp .env .env.local
```

编辑 `.env.local`：

```env
DATABASE_URL="file:./dev.db"
ANTHROPIC_API_KEY="your-claude-api-key-here"
JWT_SECRET="your-secret-key"
```

获取 Claude API Key：[https://console.anthropic.com/](https://console.anthropic.com/)

### 4. 初始化数据库

```bash
npx prisma migrate dev
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 使用流程

1. **添加学生**：在"学生管理"页面创建学生档案并添加科目
2. **上传试卷**：在"试卷上传"页面上传近期试卷供 AI 参考
3. **开始测试**：在"开始测试"页面选择学生和科目，AI 会自动根据水平出题
4. **查看分析**：在"成绩分析"页面查看 AI 生成的评估报告

## 部署

### 部署到 Vercel（推荐）

1. 将代码推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 设置环境变量：`ANTHROPIC_API_KEY`、`JWT_SECRET`、`DATABASE_URL`
4. 部署

注意：生产环境建议将 SQLite 替换为 PostgreSQL 等服务器数据库。

### 本地生产部署

```bash
npm run build
npm start
```

## AI 难度自适应机制

系统会根据学生的历史答题正确率自动调整出题难度：

- 正确率 > 80%：提升 2 级难度
- 正确率 50%-80%：保持当前难度
- 正确率 < 50%：降低 1 级难度
- 目标：维持约 70% 的正确率，确保学习效果最优

## 目录结构

```
ai-edu-platform/
├── prisma/              # 数据库模型和迁移
├── src/
│   ├── app/             # Next.js App Router 页面
│   │   ├── api/         # API 路由
│   │   ├── students/    # 学生管理页
│   │   ├── test/        # 测试页面
│   │   ├── analytics/   # 成绩分析页
│   │   └── upload/      # 试卷上传页
│   ├── components/ui/   # shadcn/ui 组件
│   └── lib/             # 工具库（Prisma、Claude API、Prompts）
├── public/              # 静态资源
└── ...
```

## License

MIT
