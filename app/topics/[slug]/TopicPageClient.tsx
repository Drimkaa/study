"use client";

import { StudyTopic } from "@/types";
import { TopicSection } from "@/components/TopicSection";
import { useTopicProgress } from "@/lib/useProgress";
import { RotateCcw } from "lucide-react";

interface TopicPageClientProps {
  topic: StudyTopic;
}

export function TopicPageClient({ topic }: TopicPageClientProps) {
  const {
    progress,
    isLoaded,
    updateSectionQuizScore,
    resetProgress,
    recordAnswer,
    markSectionCompleted,
  } = useTopicProgress(topic.slug);

  // Подсчет общего прогресса
  const totalSections = topic.sections.length;
  const completedSections = Object.keys(progress.sectionQuizScores).length;
  const overallProgress =
    totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;

  const totalQuestions = topic.sections.reduce(
    (acc, s) => acc + (s.quiz?.length || 0),
    0
  );
  const answeredQuestions = Object.values(progress.questionAnswers || {}).reduce(
    (acc, sectionAnswers) => acc + Object.keys(sectionAnswers).length,
    0
  );

  const handleQuizComplete = (
    sectionId: string,
    correct: number,
    total: number
  ) => {
    updateSectionQuizScore(sectionId, correct, total);
    markSectionCompleted(sectionId);
  };

  const handleReset = () => {
    if (
      confirm(
        "Вы уверены, что хотите сбросить весь прогресс по этой теме? Это действие нельзя отменить."
      )
    ) {
      resetProgress();
    }
  };

  if (!isLoaded) {
    return null; // Или skeleton loader
  }

  return (
    <>
      {/* Progress Bar */}
      {(completedSections > 0 || answeredQuestions > 0) && (
        <div className="mb-8 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Прогресс по разделам
                </span>
                <span className="ml-2 text-xs text-slate-500">
                  {completedSections} из {totalSections}
                </span>
              </div>
              <div className="text-xs text-slate-500">
                Ответов: {answeredQuestions}/{totalQuestions}
              </div>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-2 py-1 text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              title="Сбросить прогресс"
            >
              <RotateCcw className="w-3 h-3" />
              Сбросить
            </button>
          </div>
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-600 dark:bg-green-500 transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Sections */}
      <div>
        {topic.sections.map((section, index) => (
          <TopicSection
            key={section.id}
            section={section}
            sectionNumber={index + 1}
            savedScore={progress.sectionQuizScores[section.id]}
            onQuizComplete={handleQuizComplete}
            savedAnswers={progress.questionAnswers?.[section.id]}
            onAnswerChange={recordAnswer}
            onSectionComplete={markSectionCompleted}
          />
        ))}
      </div>
    </>
  );
}
