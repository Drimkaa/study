import { getQuizQuestions } from "@/lib/data";
import { QuizRunner } from "@/components/quiz/QuizRunner";

export const metadata = {
  title: "Тест | ExamPrep",
  description: "Проверьте свои знания в режиме экзамена",
};

export default async function QuizPage() {
  const questions = await getQuizQuestions();

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-4">
            Вопросы не найдены
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Добавьте вопросы в файл data/quiz.json
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white dark:bg-slate-950">
      <QuizRunner questions={questions} />
    </main>
  );
}
