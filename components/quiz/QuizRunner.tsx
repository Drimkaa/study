"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { QuizQuestion } from "@/types";
import { ContentRenderer } from "@/components/ContentRenderer";
import { useQuizProgress } from "@/lib/useProgress";
import { RotateCcw, ChevronRight, Check, X, Trophy } from "lucide-react";

interface QuizRunnerProps {
  questions: QuizQuestion[];
}

interface ShuffledQuestion extends QuizQuestion {
  shuffledOptions: string[];
  shuffledCorrectAnswer: number;
}

/**
 * Перемешивает массив (Fisher-Yates shuffle)
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Подготавливает вопросы: перемешивает порядок вопросов и варианты ответов
 */
function prepareQuestions(questions: QuizQuestion[]): ShuffledQuestion[] {
  const shuffledQuestions = shuffleArray(questions);

  return shuffledQuestions.map((q) => {
    // Создаем пары [индекс, вариант] для отслеживания правильного ответа
    const optionsWithIndex = q.options.map((opt, idx) => ({ opt, idx }));
    const shuffledOptionsWithIndex = shuffleArray(optionsWithIndex);

    // Находим новый индекс правильного ответа
    const newCorrectIndex = shuffledOptionsWithIndex.findIndex(
      (item) => item.idx === q.correctAnswer
    );

    return {
      ...q,
      shuffledOptions: shuffledOptionsWithIndex.map((item) => item.opt),
      shuffledCorrectAnswer: newCorrectIndex,
    };
  });
}

/**
 * Начальное состояние без shuffle (для SSR)
 */
function prepareQuestionsInitial(questions: QuizQuestion[]): ShuffledQuestion[] {
  return questions.map((q) => ({
    ...q,
    shuffledOptions: q.options,
    shuffledCorrectAnswer: q.correctAnswer,
  }));
}

export function QuizRunner({ questions }: QuizRunnerProps) {
  const { progress, isLoaded, markQuestionAnswered, finishQuiz, resetProgress } = useQuizProgress();

  // Инициализируем БЕЗ shuffle для SSR (избегаем hydration mismatch)
  const [shuffledQuestions, setShuffledQuestions] = useState<ShuffledQuestion[]>(() =>
    prepareQuestionsInitial(questions)
  );
  const [isShuffled, setIsShuffled] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(
    () => new Array(questions.length).fill(null)
  );
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  // Shuffle после mount (клиент)
  useEffect(() => {
    if (!isShuffled) {
      setShuffledQuestions(prepareQuestions(questions));
      setIsShuffled(true);
    }
  }, [questions, isShuffled]);

  const currentQuestion = shuffledQuestions[currentIndex];
  const isAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === currentQuestion?.shuffledCorrectAnswer;
  const isLastQuestion = currentIndex === shuffledQuestions.length - 1;

  // Подсчет правильных ответов
  const correctCount = useMemo(() => {
    return userAnswers.filter((answer, idx) => {
      if (answer === null) return false;
      return answer === shuffledQuestions[idx]?.shuffledCorrectAnswer;
    }).length;
  }, [userAnswers, shuffledQuestions]);

  // Переход к следующему вопросу
  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      // Сохраняем результат перед показом
      finishQuiz(correctCount, shuffledQuestions.length);
      setShowResults(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    }
  }, [isLastQuestion, correctCount, shuffledQuestions.length, finishQuiz]);

  // Обработка выбора ответа
  const handleAnswerClick = useCallback(
    (optionIndex: number) => {
      if (isAnswered) return;

      const correct = optionIndex === shuffledQuestions[currentIndex]?.shuffledCorrectAnswer;
      const questionId = shuffledQuestions[currentIndex]?.id;

      setSelectedAnswer(optionIndex);
      setUserAnswers((prev) => {
        const updated = [...prev];
        updated[currentIndex] = optionIndex;
        return updated;
      });

      // Сохраняем прогресс
      if (questionId) {
        markQuestionAnswered(questionId, correct);
      }

      // Авто-переход при правильном ответе (с небольшой задержкой для фидбека)
      if (correct) {
        setTimeout(() => {
          handleNext();
        }, 600);
      }
    },
    [isAnswered, currentIndex, shuffledQuestions, handleNext, markQuestionAnswered]
  );

  // Сброс теста
  const handleRestart = useCallback(() => {
    resetProgress();
    setShuffledQuestions(prepareQuestions(questions));
    setCurrentIndex(0);
    setUserAnswers(new Array(questions.length).fill(null));
    setSelectedAnswer(null);
    setShowResults(false);
  }, [questions, resetProgress]);

  // Экран результатов
  if (showResults) {
    const percentage = Math.round((correctCount / shuffledQuestions.length) * 100);
    const hadPreviousAttempt = progress.lastScore !== undefined && progress.lastAttempt !== undefined;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="mb-8">
          {percentage >= 70 ? (
            <div className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
              <Check className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
              <X className="w-12 h-12 text-red-600 dark:text-red-400" />
            </div>
          )}
        </div>

        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
          Тест завершен!
        </h2>

        {hadPreviousAttempt && progress.lastScore !== percentage && (
          <div className="mb-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Trophy className="w-4 h-4" />
            <span>Предыдущий результат: {progress.lastScore}%</span>
          </div>
        )}

        <p className="text-xl text-slate-600 dark:text-slate-400 mb-2">
          Вы ответили правильно на{" "}
          <span className="font-bold text-slate-900 dark:text-slate-50">
            {correctCount}
          </span>{" "}
          из{" "}
          <span className="font-bold text-slate-900 dark:text-slate-50">
            {shuffledQuestions.length}
          </span>{" "}
          вопросов
        </p>

        <p className="text-4xl font-bold mb-8">
          <span
            className={
              percentage >= 70
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }
          >
            {percentage}%
          </span>
        </p>

        <button
          onClick={handleRestart}
          className="flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-slate-50 text-white dark:text-slate-900 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
          Начать заново
        </button>
      </div>
    );
  }

  // UI теста
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Прогресс-бар */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400 mb-2">
          <span>
            Вопрос {currentIndex + 1} из {shuffledQuestions.length}
          </span>
          <span>{Math.round(((currentIndex + 1) / shuffledQuestions.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300 ease-out"
            style={{
              width: `${((currentIndex + 1) / shuffledQuestions.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Вопрос */}
      <div className="mb-8">
        <ContentRenderer
          content={currentQuestion.content}
          className="text-lg"
        />
      </div>

      {/* Варианты ответов */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {currentQuestion.shuffledOptions.map((option, idx) => {
          const isSelected = selectedAnswer === idx;
          const isCorrectOption = idx === currentQuestion.shuffledCorrectAnswer;

          let buttonClasses =
            "p-4 rounded-lg border-2 text-left transition-all duration-200 font-medium ";

          if (!isAnswered) {
            // До ответа
            buttonClasses +=
              "border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer";
          } else if (isCorrectOption) {
            // Правильный ответ (всегда зеленый после ответа)
            buttonClasses +=
              "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-200";
          } else if (isSelected && !isCorrectOption) {
            // Неправильный выбранный ответ
            buttonClasses +=
              "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200";
          } else {
            // Остальные варианты после ответа
            buttonClasses +=
              "border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed";
          }

          return (
            <button
              key={idx}
              onClick={() => handleAnswerClick(idx)}
              disabled={isAnswered}
              className={buttonClasses}
            >
              <div className="flex items-start gap-3">
                <span className="shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sm font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <div className="flex-1">
                  <ContentRenderer content={option} className="text-base [&>*]:my-0" />
                </div>
                {isAnswered && isCorrectOption && (
                  <Check className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <X className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Кнопка "Далее" */}
      {isAnswered && (
        <div className="flex justify-center">
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-slate-50 text-white dark:text-slate-900 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
          >
            {isLastQuestion ? "Завершить тест" : "Далее"}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Feedback после ответа */}
      {isAnswered && (
        <div
          className={`mt-6 p-4 rounded-lg ${
            isCorrect
              ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
          }`}
        >
          <p
            className={`font-medium ${
              isCorrect
                ? "text-green-800 dark:text-green-200"
                : "text-red-800 dark:text-red-200"
            }`}
          >
            {isCorrect ? "✓ Правильно!" : "✗ Неправильно"}
          </p>
        </div>
      )}
    </div>
  );
}
