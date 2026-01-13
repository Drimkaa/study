import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllTopics, getTopicBySlug } from "@/lib/data";
import { TopicPageClient } from "./TopicPageClient";
import { ArrowLeft, BookOpen } from "lucide-react";

interface TopicPageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for SSG
export async function generateStaticParams() {
  const topics = await getAllTopics();
  return topics.map((topic) => ({
    slug: topic.slug,
  }));
}

// Generate metadata
export async function generateMetadata({ params }: TopicPageProps) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);

  if (!topic) {
    return {
      title: "Тема не найдена | ExamPrep",
    };
  }

  return {
    title: `${topic.title} | ExamPrep`,
    description: topic.description,
  };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      {/* Back Link */}
      <Link
        href="/topics"
        className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Назад к темам</span>
      </Link>

      {/* Header */}
      <header className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50">
              {topic.title}
            </h1>
          </div>
        </div>
        <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {topic.description}
        </p>
        <div className="mt-4 text-sm text-slate-500">
          {topic.sections.length}{" "}
          {topic.sections.length === 1 ? "раздел" : "разделов"}
        </div>
      </header>

      {/* Client Component with Progress */}
      <TopicPageClient topic={topic} />
    </main>
  );
}
