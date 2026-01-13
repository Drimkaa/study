"use client";

import { useEffect, useState } from "react";

interface QuizProgress {
  answeredQuestions: number[];
  correctAnswers: number[];
  lastScore?: number;
  lastAttempt?: string; // ISO timestamp
}

interface TopicProgressEntry {
  completedSections: string[]; // section IDs
  sectionQuizScores: { [sectionId: string]: number }; // percentage 0-100
  questionAnswers: { [sectionId: string]: { [questionId: number]: number } }; // answerIndex per question
  lastVisit?: string;
}

interface TopicProgress {
  [topicSlug: string]: TopicProgressEntry;
}

const QUIZ_PROGRESS_KEY = "examprep_quiz_progress";
const TOPIC_PROGRESS_KEY = "examprep_topic_progress";

/**
 * Hook для работы с прогрессом экзамена
 */
export function useQuizProgress() {
  const [progress, setProgress] = useState<QuizProgress>({
    answeredQuestions: [],
    correctAnswers: [],
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(QUIZ_PROGRESS_KEY);
    if (stored) {
      try {
        setProgress(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse quiz progress:", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const saveProgress = (newProgress: QuizProgress) => {
    setProgress(newProgress);
    localStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(newProgress));
  };

  const markQuestionAnswered = (questionId: number, isCorrect: boolean) => {
    const newProgress = { ...progress };
    if (!newProgress.answeredQuestions.includes(questionId)) {
      newProgress.answeredQuestions.push(questionId);
    }
    if (isCorrect && !newProgress.correctAnswers.includes(questionId)) {
      newProgress.correctAnswers.push(questionId);
    }
    saveProgress(newProgress);
  };

  const finishQuiz = (score: number, total: number) => {
    const percentage = Math.round((score / total) * 100);
    saveProgress({
      ...progress,
      lastScore: percentage,
      lastAttempt: new Date().toISOString(),
    });
  };

  const resetProgress = () => {
    const emptyProgress: QuizProgress = {
      answeredQuestions: [],
      correctAnswers: [],
    };
    saveProgress(emptyProgress);
  };

  return {
    progress,
    isLoaded,
    markQuestionAnswered,
    finishQuiz,
    resetProgress,
  };
}

/**
 * Hook для работы с прогрессом тем
 */
export function useTopicProgress(topicSlug: string) {
  const [progress, setProgress] = useState<TopicProgressEntry>({
    completedSections: [],
    sectionQuizScores: {},
    questionAnswers: {},
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(TOPIC_PROGRESS_KEY);
    let allProgress: TopicProgress = {};
    if (stored) {
      try {
        allProgress = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse topic progress:", e);
      }
    }
    setProgress(
      allProgress[topicSlug] || {
        completedSections: [],
        sectionQuizScores: {},
        questionAnswers: {},
      }
    );
    setIsLoaded(true);
  }, [topicSlug]);

  const saveTopicProgress = (newProgress: TopicProgressEntry) => {
    setProgress(newProgress);

    const stored = localStorage.getItem(TOPIC_PROGRESS_KEY);
    let allProgress: TopicProgress = {};
    if (stored) {
      try {
        allProgress = JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse topic progress:", e);
      }
    }

    allProgress[topicSlug] = newProgress;
    localStorage.setItem(TOPIC_PROGRESS_KEY, JSON.stringify(allProgress));
  };

  const markSectionCompleted = (sectionId: string) => {
    const newProgress = { ...progress };
    if (!newProgress.completedSections.includes(sectionId)) {
      newProgress.completedSections.push(sectionId);
    }
    newProgress.lastVisit = new Date().toISOString();
    saveTopicProgress(newProgress);
  };

  const updateSectionQuizScore = (
    sectionId: string,
    correct: number,
    total: number
  ) => {
    const newProgress = { ...progress };
    const percentage = Math.round((correct / total) * 100);
    newProgress.sectionQuizScores[sectionId] = percentage;
    newProgress.lastVisit = new Date().toISOString();
    saveTopicProgress(newProgress);
  };

  const resetProgress = () => {
    const emptyProgress: TopicProgressEntry = {
      completedSections: [],
      sectionQuizScores: {},
      questionAnswers: {},
    };
    saveTopicProgress(emptyProgress);
  };

  const recordAnswer = (
    sectionId: string,
    questionId: number,
    answerIndex: number
  ) => {
    const existingAnswers = progress.questionAnswers || {};
    const newSectionAnswers = {
      ...(existingAnswers[sectionId] || {}),
      [questionId]: answerIndex,
    };

    const newProgress: TopicProgressEntry = {
      ...progress,
      questionAnswers: {
        ...existingAnswers,
        [sectionId]: newSectionAnswers,
      },
      lastVisit: new Date().toISOString(),
    };
    saveTopicProgress(newProgress);
  };

  const resetSection = (sectionId: string) => {
    const { [sectionId]: _, ...restScores } = progress.sectionQuizScores || {};
    const existingAnswers = progress.questionAnswers || {};
    const { [sectionId]: __, ...restAnswers } = existingAnswers;
    const newProgress: TopicProgressEntry = {
      ...progress,
      completedSections: (progress.completedSections || []).filter((id) => id !== sectionId),
      sectionQuizScores: restScores,
      questionAnswers: restAnswers,
      lastVisit: new Date().toISOString(),
    };
    saveTopicProgress(newProgress);
  };

  return {
    progress,
    isLoaded,
    markSectionCompleted,
    updateSectionQuizScore,
    resetProgress,
    recordAnswer,
    resetSection,
  };
}
