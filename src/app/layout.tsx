import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "智学伴侣 - AI 智能教育平台",
  description: "AI驱动的个性化学习评估与出题系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 antialiased font-sans">
        <Navbar />
        <main className="container mx-auto px-4 py-6 max-w-6xl">
          {children}
        </main>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}

function Navbar() {
  return (
    <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 max-w-6xl flex items-center justify-between h-14">
        <a href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          智学伴侣
        </a>
        <div className="flex items-center gap-1">
          <NavLink href="/">仪表盘</NavLink>
          <NavLink href="/students">学生管理</NavLink>
          <NavLink href="/test">开始测试</NavLink>
          <NavLink href="/upload">试卷上传</NavLink>
          <NavLink href="/analytics">成绩分析</NavLink>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
    >
      {children}
    </a>
  );
}
