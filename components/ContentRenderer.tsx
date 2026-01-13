"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface ContentRendererProps {
  content: string;
  className?: string;
}

/**
 * Универсальный компонент для рендеринга Markdown контента
 * Поддерживает: LaTeX формулы, изображения, таблицы, списки и т.д.
 */
export function ContentRenderer({ content, className = "" }: ContentRendererProps) {
  // Препроцессинг: заменяем \(...\) и \\(...\\) на $...$ для inline math
  const processedContent = content
    .replace(/\\\\\(/g, '$')  // \\( (двойной backslash после JSON парсинга)
    .replace(/\\\\\)/g, '$')  // \\)
    .replace(/\\\(/g, '$')    // \( (одинарный backslash)
    .replace(/\\\)/g, '$');   // \)

  return (
    <div className={`prose prose-slate dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[[rehypeKatex, { 
          strict: false,
          trust: true,
          colorIsTextColor: true 
        }]]}
        components={{
          // Заголовки
          h1: ({ node, ...props }) => (
            <h1
              {...props}
              className="text-3xl font-bold text-slate-900 dark:text-slate-50 mt-8 mb-4 first:mt-0"
            />
          ),
          h2: ({ node, ...props }) => (
            <h2
              {...props}
              className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-6 mb-3 first:mt-0"
            />
          ),
          h3: ({ node, ...props }) => (
            <h3
              {...props}
              className="text-xl font-semibold text-slate-900 dark:text-slate-50 mt-5 mb-2 first:mt-0"
            />
          ),
          h4: ({ node, ...props }) => (
            <h4
              {...props}
              className="text-lg font-semibold text-slate-900 dark:text-slate-50 mt-4 mb-2 first:mt-0"
            />
          ),
          // Списки
          ul: ({ node, ...props }) => (
            <ul
              {...props}
              className="list-disc list-outside ml-6 my-4 space-y-2 text-slate-700 dark:text-slate-300"
            />
          ),
          ol: ({ node, ...props }) => (
            <ol
              {...props}
              className="list-decimal list-outside ml-6 my-4 space-y-2 text-slate-700 dark:text-slate-300"
            />
          ),
          li: ({ node, ...props }) => (
            <li
              {...props}
              className="text-slate-700 dark:text-slate-300 leading-relaxed"
            />
          ),
          // Параграфы
          p: ({ node, ...props }) => (
            <p
              {...props}
              className="text-slate-700 dark:text-slate-300 leading-relaxed my-3"
            />
          ),
          // Кастомный рендер для изображений
          img: ({ node, ...props }) => (
            <img
              {...props}
              className="max-w-full h-auto mx-auto my-4 border border-slate-200 dark:border-slate-700 bg-white p-0.5"
              loading="lazy"
            />
          ),
          // Стилизация таблиц
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-4">
              <table
                {...props}
                className="min-w-full border-collapse border border-slate-300 dark:border-slate-600"
              />
            </div>
          ),
          th: ({ node, ...props }) => (
            <th
              {...props}
              className="border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 px-4 py-2 text-left font-semibold"
            />
          ),
          td: ({ node, ...props }) => (
            <td
              {...props}
              className="border border-slate-300 dark:border-slate-600 px-4 py-2"
            />
          ),
          // Стилизация code блоков
          code: ({ node, className, children, ...props }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code
                  className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-[family-name:var(--font-geist-mono)]"
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          // Стилизация pre блоков (для ASCII-графиков и кода)
          pre: ({ node, ...props }) => (
            <pre
              {...props}
              className="bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-4 rounded-lg overflow-x-auto my-4 font-[family-name:var(--font-geist-mono)] text-[13px] whitespace-pre leading-[1.4] [letter-spacing:0] border border-slate-200 dark:border-slate-700"
              style={{ fontVariantLigatures: 'none' }}
            />
          ),
          // Жирный и курсив
          strong: ({ node, ...props }) => (
            <strong
              {...props}
              className="font-bold text-slate-900 dark:text-slate-50"
            />
          ),
          em: ({ node, ...props }) => (
            <em
              {...props}
              className="italic text-slate-700 dark:text-slate-300"
            />
          ),
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}
