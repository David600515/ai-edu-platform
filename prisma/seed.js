const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // 创建学生
  const student1 = await prisma.student.create({
    data: {
      name: "李明",
      grade: "高二",
      subjects: {
        create: [
          { name: "数学", textbookVersion: "人教版必修二", currentScore: 85 },
          { name: "物理", textbookVersion: "人教版必修二", currentScore: 78 },
          { name: "英语", textbookVersion: "人教版必修二", currentScore: 90 },
        ],
      },
    },
  });

  const student2 = await prisma.student.create({
    data: {
      name: "张小红",
      grade: "高一",
      subjects: {
        create: [
          { name: "数学", textbookVersion: "人教版必修一", currentScore: 72 },
          { name: "语文", textbookVersion: "人教版必修一", currentScore: 88 },
        ],
      },
    },
  });

  console.log("种子数据创建完成！");
  console.log(`学生1: ${student1.name} (${student1.grade})`);
  console.log(`学生2: ${student2.name} (${student2.grade})`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
