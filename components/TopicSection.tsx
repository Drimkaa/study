"use client";

import { useState, useEffect } from "react";
import { StudySection, Question } from "@/types";
import { ContentRenderer } from "@/components/ContentRenderer";
import { CheckCircle, XCircle, HelpCircle, Award } from "lucide-react";

interface TopicSectionProps {
  section: StudySection;
  sectionNumber: number;
  savedScore?: number; // Сохраненный результат из localStorage
  onQuizComplete?: (sectionId: string, correct: number, total: number) => void;
  savedAnswers?: Record<number, number>;
  onAnswerChange?: (
    sectionId: string,
    questionId: number,
    answerIndex: number
  ) => void;
  onSectionComplete?: (sectionId: string) => void;
}

interface QuizQuestionProps {
  question: Question;
  questionNumber: number;
  selectedAnswer?: number;
  onSelect: (questionIndex: number, answerIndex: number) => void;
}

function SectionQuizQuestion({ 
  question, 
  questionNumber,
  selectedAnswer,
  onSelect 
}: QuizQuestionProps) {
  const isAnswered = selectedAnswer !== undefined;
  const isCorrect = selectedAnswer === question.correctAnswer;

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    onSelect(questionNumber - 1, index); // Pass question index (0-based)
  };

  return (
    <div className="py-4 first:pt-0 last:pb-0">
      {/* Question */}
      <div className="flex items-start gap-3 mb-4">
        <span className="shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400">
          {questionNumber}
        </span>
        <div className="flex-1">
          <ContentRenderer content={question.content} className="text-sm" />
        </div>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-9">
        {question.options.map((option, idx) => {
          const isSelected = selectedAnswer === idx;
          const isCorrectOption = idx === question.correctAnswer;

          let buttonClasses =
            "p-3 rounded-lg border text-left text-sm transition-all duration-200 ";

          if (!isAnswered) {
            buttonClasses +=
              "border-slate-200 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer";
          } else if (isCorrectOption) {
            buttonClasses +=
              "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-200";
          } else if (isSelected && !isCorrectOption) {
            buttonClasses +=
              "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200";
          } else {
            buttonClasses +=
              "border-slate-200 dark:border-slate-600 opacity-50";
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={isAnswered}
              className={buttonClasses}
            >
              <div className="flex items-center gap-2">
                <span className="shrink-0 w-5 h-5 rounded bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-medium">
                  {String.fromCharCode(65 + idx)}
                </span>
                <div className="flex-1">
                  <ContentRenderer content={option} className="text-sm [&>*]:my-0" />
                </div>
                {isAnswered && isCorrectOption && (
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {isAnswered && (
        <div
          className={`mt-3 ml-9 p-2 rounded-lg text-sm ${
            isCorrect
              ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300"
              : "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300"
          }`}
        >
          {isCorrect ? "✓ Правильно!" : "✗ Неправильно. Правильный ответ выделен зелёным."}
        </div>
      )}
    </div>
  );
}

export function TopicSection({ 
  section, 
  sectionNumber, 
  savedScore,
  onQuizComplete,
  savedAnswers,
  onAnswerChange,
  onSectionComplete,
}: TopicSectionProps) {
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizComplete, setQuizComplete] = useState(false);

  // Подхватываем сохраненные ответы при монтировании/смене секции
  useEffect(() => {
    if (savedAnswers) {
      setQuizAnswers(savedAnswers);
      // Проверяем, полностью ли заполнен квиз
      const isComplete = Object.keys(savedAnswers).length === section.quiz.length;
      setQuizComplete(isComplete);
    } else {
      // Сброс состояния при смене секции
      setQuizAnswers({});
      setQuizComplete(false);
    }
  }, [section.id]); // Зависимость только от section.id, чтобы избежать циклов

  // Проверяем завершенность квиза только когда пользователь отвечает
  useEffect(() => {
    if (!section.quiz || quizComplete) return;
    
    const answerCount = Object.keys(quizAnswers).length;
    if (answerCount === section.quiz.length) {
      setQuizComplete(true);
      
      // Подсчитываем правильные ответы
      const correctCount = section.quiz.filter(
        (q, idx) => quizAnswers[idx] === q.correctAnswer
      ).length;
      
      // Сохраняем прогресс
      if (onQuizComplete) {
        onQuizComplete(section.id, correctCount, section.quiz.length);
      }
      if (onSectionComplete) {
        onSectionComplete(section.id);
      }
    }
  }, [quizAnswers, quizComplete]); // Убрали лишние зависимости

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [questionIndex]: answerIndex }));
    if (onAnswerChange) {
      onAnswerChange(section.id, questionIndex, answerIndex);
    }
  };

  // Подсчет правильных ответов для отображения
  const correctAnswersCount = section.quiz
    ? section.quiz.filter((q, idx) => quizAnswers[idx] === q.correctAnswer).length
    : 0;

  const allAnswered = section.quiz ? Object.keys(quizAnswers).length === section.quiz.length : false;

  return (
    <section className="mb-16 last:mb-0">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="shrink-0 w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-50 flex items-center justify-center text-lg font-bold text-white dark:text-slate-900">
          {sectionNumber}
        </span>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          {section.title}
        </h2>
        {savedScore !== undefined && savedScore > 0 && (
          <div className="ml-auto flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm font-medium">
            <Award className="w-4 h-4" />
            <span>{savedScore}%</span>
          </div>
        )}
      </div>

      {/* Theory Content */}
      <div className="mb-8">
        <ContentRenderer content={section.content} />
      </div>

      {/* Quiz Block */}
      {section.quiz && section.quiz.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6">
          {/* Quiz Header */}
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
            <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Проверь себя
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              ({section.quiz.length}{" "}
              {section.quiz.length === 1 ? "вопрос" : "вопроса"})
            </span>
            {allAnswered && (
              <span className="ml-auto text-sm font-medium">
                <span className={correctAnswersCount === section.quiz.length ? "text-green-600 dark:text-green-400" : "text-slate-600 dark:text-slate-400"}>
                  {correctAnswersCount} из {section.quiz.length}
                </span>
              </span>
            )}
          </div>

          {/* Quiz Questions */}
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {section.quiz.map((q, idx) => (
              <SectionQuizQuestion
                key={`${section.id}-q${idx}`}
                question={q}
                questionNumber={idx + 1}
                selectedAnswer={quizAnswers[idx]}
                onSelect={(_, answerIndex) => handleAnswerSelect(idx, answerIndex)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
