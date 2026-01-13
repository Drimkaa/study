/**
 * Question - универсальный тип вопроса
 * Используется и в режиме Экзамена, и в мини-квизах внутри тем
 */
export interface Question {
  id: number;
  content: string; // Markdown: текст вопроса + картинка + формула
  options: string[]; // Варианты ответов
  correctAnswer: number; // Индекс правильного варианта (0, 1, 2, ...)
}

/**
 * QuizQuestion - для режима "Экзамен" (обратная совместимость)
 * @deprecated Используй Question вместо этого
 */
export interface QuizQuestion {
  id: number;
  content: string;
  options: string[];
  correctAnswer: number;
}

/**
 * StudySection - секция учебного материала
 * Содержит теорию и закрепляющий мини-квиз
 */
export interface StudySection {
  id: string;
  title: string; // Заголовок подтемы (например, "Слои OSI")
  content: string; // Markdown: Лекционный материал
  quiz: Question[]; // 2-3 вопроса по этому куску теории
}

/**
 * StudyTopic - структура JSON файла для темы обучения
 */
export interface StudyTopic {
  slug: string; // Имя файла (например 'network')
  title: string; // Заголовок ("Компьютерные Сети")
  description: string; // Вводное слово
  sections: StudySection[]; // Массив секций (теория + квиз)
}

/**
 * StudyTopicMetadata - метаданные для списка тем (getAllTopics)
 */
export interface StudyTopicMetadata {
  slug: string;
  title: string;
  description: string;
  sectionCount: number; // количество секций в теме
}

/**
 * TopicGroup - группа тем для организации
 */
export interface TopicGroup {
  id: string; // Уникальный идентификатор группы
  title: string; // Заголовок группы ("Основы", "Лабораторные", etc.)
  description?: string; // Описание группы (опционально)
  topics: string[]; // Массив slug'ов тем
}

/**
 * TopicsStructure - структура файла topics-structure.json
 */
export interface TopicsStructure {
  groups: TopicGroup[];
}

/**
 * GroupedTopics - сгруппированные темы с полными метаданными
 */
export interface GroupedTopics {
  id: string;
  title: string;
  description?: string;
  topics: StudyTopicMetadata[];
}

