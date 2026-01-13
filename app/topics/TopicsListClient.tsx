"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, RotateCcw } from "lucide-react";
import { GroupedTopics } from "@/types";

const TOPIC_PROGRESS_KEY = "examprep_topic_progress";

type StoredTopicProgress = Record<
    string,
    {
        completedSections?: string[];
        sectionQuizScores?: Record<string, number>;
    }
>;

interface TopicsListClientProps {
    groupedTopics: GroupedTopics[];
}

export function TopicsListClient({ groupedTopics }: TopicsListClientProps) {
    const [progress, setProgress] = useState<StoredTopicProgress>({});
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem(TOPIC_PROGRESS_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored) as StoredTopicProgress;
                setProgress(parsed);
            } catch (e) {
                console.error("Failed to parse topic progress", e);
            }
        }
        setIsLoaded(true);
    }, []);

    const handleReset = (slug: string) => {
        const { [slug]: _, ...rest } = progress;
        const updated = rest;
        setProgress(updated);
        localStorage.setItem(TOPIC_PROGRESS_KEY, JSON.stringify(updated));
    };

    return (
        <div className="space-y-12">
            {groupedTopics.map((group) => (
                <section key={group.id}>
                    {/* Group Header */}
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-2">
                            {group.title}
                        </h2>
                        {group.description && (
                            <p className="text-slate-600 dark:text-slate-400">
                                {group.description}
                            </p>
                        )}
                    </div>

                    {/* Topics Grid */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.topics.map((topic) => {
                            const topicProgress = progress[topic.slug];
                            const completedSections = topicProgress?.sectionQuizScores
                                ? Object.keys(topicProgress.sectionQuizScores).length
                                : 0;
                            const percent = topic.sectionCount
                                ? Math.round((completedSections / topic.sectionCount) * 100)
                                : 0;

                            return (
                                <Link
                                    href={`/topics/${topic.slug}`}
                                    key={topic.slug}
                                    className="group relative block p-6 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-green-500 dark:hover:border-green-500 transition-all hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between mb-3 relative z-10">
                                        <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                            <BookOpen className="w-5 h-5 text-green-600 dark:text-green-400" />
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
                                    </div>

                                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2 relative z-10">
                                        {topic.title}
                                    </h3>

                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2 relative z-10">
                                        {topic.description}
                                    </p>

                                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-500 relative z-10">
                                        <span>
                                            {topic.sectionCount} {topic.sectionCount === 1 ? "раздел" : topic.sectionCount < 5 ? "раздела" : "разделов"}
                                        </span>
                                        {isLoaded && topicProgress && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    handleReset(topic.slug);
                                                }}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 hover:text-red-600 hover:border-red-500 dark:hover:text-red-400 dark:hover:border-red-400 transition-colors"
                                                title="Сбросить прогресс по теме"
                                            >
                                                <RotateCcw className="w-3 h-3" />
                                                Сбросить
                                            </button>
                                        )}
                                    </div>

                                    {isLoaded && (
                                        <div className="mt-4">
                                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                                                <span>Прогресс</span>
                                                <span>{percent}%</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-green-600 dark:bg-green-500 transition-all duration-500"
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </section>
            ))}
        </div>
    );
}
               
