import Link from "next/link";
import { GraduationCap, BookOpen, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="max-w-5xl mx-auto px-4 py-16">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-50 mb-4">
          Добро пожаловать в{" "}
          <span className="text-blue-600">ExamPrep</span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Подготовьтесь к экзаменам эффективно. Изучайте материалы и проверяйте свои знания.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {/* Quiz Card */}
        <Link
          href="/quiz"
          className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 transition-all hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-lg"
        >
          <div className="mb-4">
            <div className="w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
              <GraduationCap className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-2">
              Начать Экзамен
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Проверьте свои знания в режиме тестирования. Случайные вопросы, мгновенная обратная связь.
            </p>
          </div>
          <div className="flex items-center text-blue-600 dark:text-blue-400 font-medium">
            <span>Начать тест</span>
            <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* Topics Card */}
        <Link
          href="/topics"
          className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 transition-all hover:border-green-500 dark:hover:border-green-500 hover:shadow-lg"
        >
          <div className="mb-4">
            <div className="w-14 h-14 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-2">
              База Знаний
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Изучайте материалы по темам. Подробные ответы на вопросы с формулами и примерами.
            </p>
          </div>
          <div className="flex items-center text-green-600 dark:text-green-400 font-medium">
            <span>Открыть темы</span>
            <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      </div>

      {/* Stats (optional) */}
      <div className="mt-16 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-500">
          Постоянно обновляемая база вопросов и материалов
        </p>
      </div>
    </main>
  );
}
