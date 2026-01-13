import fs from "fs/promises";
import path from "path";
import { 
  QuizQuestion, 
  StudyTopic, 
  StudyTopicMetadata, 
  TopicsStructure, 
  GroupedTopics 
} from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");
const QUIZ_FILE = path.join(DATA_DIR, "quiz.json");
const TOPICS_DIR = path.join(DATA_DIR, "topics");
const TOPICS_STRUCTURE_FILE = path.join(DATA_DIR, "topics-structure.json");

/**
 * Читает quiz.json и возвращает типизированный массив вопросов
 */
export async function getQuizQuestions(): Promise<QuizQuestion[]> {
  try {
    const content = await fs.readFile(QUIZ_FILE, "utf-8");
    const data = JSON.parse(content) as QuizQuestion[];
    return data;
  } catch (error) {
    console.error("Error reading quiz.json:", error);
    return [];
  }
}

/**
 * Сканирует папку data/topics и возвращает метаданные всех тем
 */
export async function getAllTopics(): Promise<StudyTopicMetadata[]> {
  try {
    const files = await fs.readdir(TOPICS_DIR);
    const jsonFiles = files.filter((f) => f.endsWith(".json"));

    const topics: StudyTopicMetadata[] = [];

    for (const file of jsonFiles) {
      const slug = file.replace(".json", "");
      const filePath = path.join(TOPICS_DIR, file);
      const content = await fs.readFile(filePath, "utf-8");
      const topic = JSON.parse(content) as StudyTopic;

      topics.push({
        slug: topic.slug,
        title: topic.title,
        description: topic.description,
        sectionCount: topic.sections.length,
      });
    }

    return topics;
  } catch (error) {
    console.error("Error reading topics directory:", error);
    return [];
  }
}

/**
 * Читает конкретный файл темы по slug и возвращает полный объект StudyTopic
 */
export async function getTopicBySlug(slug: string): Promise<StudyTopic | null> {
  try {
    const filePath = path.join(TOPICS_DIR, `${slug}.json`);
    const content = await fs.readFile(filePath, "utf-8");
    const topic = JSON.parse(content) as StudyTopic;
    return topic;
  } catch (error) {
    console.error(`Error reading topic ${slug}:`, error);
    return null;
  }
}

/**
 * Читает topics-structure.json и возвращает структуру групп
 */
export async function getTopicsStructure(): Promise<TopicsStructure | null> {
  try {
    const content = await fs.readFile(TOPICS_STRUCTURE_FILE, "utf-8");
    const structure = JSON.parse(content) as TopicsStructure;
    return structure;
  } catch (error) {
    console.error("Error reading topics-structure.json:", error);
    return null;
  }
}

/**
 * Возвращает сгруппированные темы с полными метаданными
 * Читает topics-structure.json и обогащает каждую тему метаданными из JSON файлов
 */
export async function getGroupedTopics(): Promise<GroupedTopics[]> {
  try {
    const structure = await getTopicsStructure();
    if (!structure) {
      // Fallback: если нет structure файла, возвращаем все темы в одной группе
      const allTopics = await getAllTopics();
      return [
        {
          id: "all",
          title: "Все темы",
          topics: allTopics,
        },
      ];
    }

    const groupedTopics: GroupedTopics[] = [];

    for (const group of structure.groups) {
      const topicMetadata: StudyTopicMetadata[] = [];

      for (const slug of group.topics) {
        const topic = await getTopicBySlug(slug);
        if (topic) {
          topicMetadata.push({
            slug: topic.slug,
            title: topic.title,
            description: topic.description,
            sectionCount: topic.sections.length,
          });
        }
      }

      groupedTopics.push({
        id: group.id,
        title: group.title,
        description: group.description,
        topics: topicMetadata,
      });
    }

    return groupedTopics;
  } catch (error) {
    console.error("Error in getGroupedTopics:", error);
    return [];
  }
}

