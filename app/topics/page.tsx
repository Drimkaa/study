import { getGroupedTopics } from "@/lib/data";
import { TopicsListClient } from "./TopicsListClient";
import { BookOpen } from "lucide-react";

export const metadata = {
  title: "Темы | ExamPrep",
  description: "Выберите тему для изучения",
};

export default async function TopicsPage() {
  const groupedTopics = await getGroupedTopics();

  if (groupedTopics.length === 0) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-4">
            Темы не найдены
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Добавьте файлы тем в папку data/topics/
          </p>
        </div>
      </main>
    );
  }

  const totalTopics = groupedTopics.reduce((sum, group) => sum + group.topics.length, 0);

  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
          База Знаний
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Выберите тему для изучения. Всего тем: {totalTopics}
        </p>
      </div>

      <TopicsListClient groupedTopics={groupedTopics} />
    </main>
  );
}
