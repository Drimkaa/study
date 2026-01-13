# Copilot Instructions for ExamPrep

## Project Overview
**ExamPrep** — образовательное приложение на **Next.js 14+** (App Router) с TypeScript и Tailwind CSS. Архитектура: **File-Based CMS** с JSON-файлами, читаемыми через Node.js `fs`.

## Data Architecture

### Core Principle: Markdown-Based Content
Весь контент (вопросы, ответы, картинки, формулы) хранится как **Markdown-строки**. Это позволяет:
- Вставлять LaTeX формулы: `\( x^2 \)` или `$$ E = mc^2 $$`
- Вставлять изображения: `![alt text](/images/diagram.png)`
- Использовать markdown форматирование: **bold**, *italic*, списки, таблицы и т.д.
- Комбинировать все в одном поле без отдельных файлов или свойств

### Directory Structure
```
data/
├── quiz.json                 # Массив вопросов для режима "Экзамен"
└── topics/
    ├── network.json          # Тема "Компьютерные сети"
    ├── algorithms.json       # Тема "Алгоритмы"
    └── ...
```

### TypeScript Interfaces (`types/index.ts`)

**`QuizQuestion`** — вопрос для экзамена с markdown контентом:
```typescript
interface QuizQuestion {
  id: number;
  content: string;           // Markdown! Вопрос + LaTeX + изображения
  options: string[];         // Варианты ответов (текст или markdown)
  correctAnswer: number;     // Индекс правильного ответа (0-3)
}
```

**`StudyItem`** — один вопрос-ответ в режиме обучения:
```typescript
interface StudyItem {
  question: string;          // Заголовок/вопрос (Markdown)
  answer: string;            // Ответ (Markdown + LaTeX + изображения)
}
```

**`StudyTopic`** — структура файла с темой:
```typescript
interface StudyTopic {
  slug: string;              // id файла ("network" для network.json)
  title: string;             // название темы
  description: string;       // описание (Markdown)
  items: StudyItem[];        // массив вопросов-ответов
}
```

**`StudyTopicMetadata`** — для списка тем:
```typescript
interface StudyTopicMetadata {
  slug: string;
  title: string;
  description: string;
  itemCount: number;
}
```

### Server-Side Data Utilities (`lib/data.ts`)

Три основные функции для чтения JSON:

**`getQuizQuestions()`** — читает `data/quiz.json`
```typescript
const questions = await getQuizQuestions();
// Возвращает: QuizQuestion[]
```

**`getAllTopics()`** — сканирует `data/topics/*.json` и возвращает метаданные
```typescript
const topics = await getAllTopics();
// Возвращает: StudyTopicMetadata[]
```

**`getTopicBySlug(slug: string)`** — читает конкретный файл темы
```typescript
const topic = await getTopicBySlug("network");
// Возвращает: StudyTopic | null
```

### Data Format Examples

**`data/quiz.json`** — массив с markdown контентом:
```json
[
  {
    "id": 1,
    "content": "Рассмотрим график функции:\n\n![График](/images/func_01.png)\n\nКакая формула соответствует этому графику? \\( y = x^2 + 2 \\)",
    "options": ["y = x", "y = x^2", "y = 2x", "y = -x"],
    "correctAnswer": 1
  },
  {
    "id": 2,
    "content": "Вычислите интеграл:\n\n$$ \\int_0^1 x^2 dx $$",
    "options": ["1/3", "1/2", "2/3", "1"],
    "correctAnswer": 0
  }
]
```

**`data/topics/network.json`** — тема с markdown ответами:
```json
{
  "slug": "network",
  "title": "Компьютерные Сети",
  "description": "Основные концепции TCP/IP, протоколы и архитектура",
  "items": [
    {
      "question": "## Что такое OSI модель?",
      "answer": "OSI описывает 7 уровней...\n\n### Список слоев:\n- Физический\n- Канальный\n- ...\n\n![OSI layers](/images/osi.png)"
    }
  ]
}
```

### Markdown Content Rules

- **Inline LaTeX**: `\( x^2 \)` или `$x^2$`
- **Block LaTeX**: `$$ E = mc^2 $$` (на отдельной строке)
- **Images**: `![alt text](/images/filename.png)` или `![](/public/images/filename.png)`
- **Formatting**: `**bold**`, `*italic*`, `~~strikethrough~~`
- **Lists**: `- item` или `1. item`
- **Tables**: стандартный Markdown синтаксис таблиц
- **Code**: \`inline\` или \`\`\`lang ... \`\`\`
- **Headings**: `# H1`, `## H2`, `### H3`, etc.

## Architecture & Components

### Page Structure (App Router)
- **`app/layout.tsx`** — Root layout, конфигурация шрифтов и метаданных
- **`app/page.tsx`** — Главная страница с меню режимов
- **`app/quiz/page.tsx`** — Режим экзамена (список вопросов)
- **`app/quiz/[id]/page.tsx`** — Одиночный вопрос экзамена (динамический маршрут)
- **`app/study/page.tsx`** — Список тем обучения
- **`app/study/[slug]/page.tsx`** — Вопросы-ответы по теме

### Component Conventions
- Use **functional components** with explicit TypeScript types
- Components are **Server Components** by default (can fetch data with `getTopicBySlug`)
- Add `"use client"` for interactive elements (buttons, forms, state)
- Use **Tailwind classes** directly; no inline styles
- **Dark mode** via `dark:` prefix (e.g., `dark:bg-slate-900`)
- Icons via **lucide-react** (e.g., `import { ChevronRight } from "lucide-react"`)
- Markdown rendering via **react-markdown** with **remark-gfm** and **rehype** plugins

## Styling & Design

- **Framework**: Tailwind CSS 4 with PostCSS
- **Minimal aesthetic**: Clean typography, whitespace, muted colors
- **Dark mode**: Fully supported (`dark:` utilities)
- **Fonts**: Geist sans & mono (optimized via `next/font`)
- **Responsive**: Mobile-first with `sm:`, `md:` breakpoints

### Color Palette
- Background: `bg-white` / `dark:bg-slate-950`
- Text: `text-slate-900` / `dark:text-slate-50`
- Accents: `text-blue-600` for links
- Borders: `border-slate-200` / `dark:border-slate-800`

## Development Workflows

### Build & Run
```bash
npm run dev       # Start dev server (http://localhost:3000)
npm run build     # Production build
npm start         # Run production server
```

### Key Files
- `tsconfig.json` — Strict TypeScript, `@/*` alias for root imports
- `next.config.ts` — Next.js config
- `postcss.config.mjs` — Tailwind CSS PostCSS setup
- `package.json` — Dependencies

## Integration Points

### External Dependencies
- **Next.js 16**: Routing, SSR, Image optimization
- **React 19**: UI framework
- **Tailwind CSS 4**: Utility-first CSS
- **lucide-react**: Icon library
- **react-markdown**: Markdown to JSX (с remark-gfm для таблиц)
- **rehype-highlight** (TBD): Syntax highlighting для code blocks
- **katex** или **react-katex** (TBD): Rendering LaTeX формул

### No Backend Services
- File-based only (no API routes, no database)
- All data read server-side via `lib/data.ts`

## Important Patterns

1. **Markdown-First**: Все содержимое — это markdown. Используй markdown синтаксис для всего контента.
2. **File-Based CMS**: Добавляй новые темы через JSON файлы в `data/topics/`.
3. **Server Components**: Fetch данные на сервере, передай markdown клиенту.
4. **Dynamic Routes**: `[slug]` или `[id]` для параметризованных страниц.
5. **Type Safety**: Все fetches возвращают типизированные объекты.

## Common Tasks

### Add a New Quiz Question
Добавь объект в `data/quiz.json`:
```json
{
  "id": 3,
  "content": "Вопрос с ![картинкой](/images/img.png) и формулой \\( f(x) \\)",
  "options": ["Ответ 1", "Ответ 2", "Ответ 3"],
  "correctAnswer": 0
}
```

### Add a New Study Topic
Создай `data/topics/new-topic.json`:
```json
{
  "slug": "new-topic",
  "title": "Topic Title",
  "description": "Description",
  "items": [
    {
      "question": "## Question Title",
      "answer": "Markdown answer with ![image](/images/img.png) and \\( LaTeX \\)"
    }
  ]
}
```

### Create a New Page Route
Создай `app/new-route/page.tsx`:
```tsx
import { getQuizQuestions } from "@/lib/data";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default async function Page() {
  const questions = await getQuizQuestions();
  return (
    <div>
      {questions.map((q) => (
        <ReactMarkdown key={q.id} remarkPlugins={[remarkGfm]}>
          {q.content}
        </ReactMarkdown>
      ))}
    </div>
  );
}
```

## Math & Markdown Rendering Pipeline

Для полного рендеринга markdown + LaTeX + изображений нужны:

1. **Markdown Parser**: `react-markdown` + `remark-gfm` (таблицы, strikethrough)
2. **LaTeX Renderer**: `katex` или `react-katex` (преобразует `\(formula\)` в MathML)
3. **Image Optimization**: `next/image` для статичных картинок или `<img>` для markdown
4. **Syntax Highlighting**: `rehype-highlight` для code blocks (опционально)

---

**Stack**: Next.js 16 · TypeScript · Tailwind CSS 4 · lucide-react · react-markdown · katex  
**Data Format**: Markdown-based JSON  
**Updated**: January 12, 2026
