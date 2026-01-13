/**
 * Генератор структуры топиков
 * 
 * Сканирует все JSON файлы в data/topics/ и генерирует базовую структуру
 * с группировкой "Основное" (все топики вместе).
 * 
 * Запуск: node scripts/generate-topics-structure.js
 */

const fs = require('fs');
const path = require('path');

const TOPICS_DIR = path.join(__dirname, '../data/topics');
const OUTPUT_FILE = path.join(__dirname, '../data/topics-structure.json');

function generateStructure() {
  console.log('🔍 Сканирование топиков...');
  
  // Читаем все JSON файлы из data/topics/
  const files = fs.readdirSync(TOPICS_DIR).filter(f => f.endsWith('.json'));
  
  console.log(`📁 Найдено топиков: ${files.length}`);
  
  // Собираем слаги и названия топиков
  const topicsData = [];
  
  for (const file of files) {
    const slug = path.basename(file, '.json');
    const filePath = path.join(TOPICS_DIR, file);
    
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const topic = JSON.parse(content);
      topicsData.push({
        slug,
        title: topic.title || slug
      });
    } catch (error) {
      console.warn(`⚠️  Не удалось прочитать ${file}:`, error.message);
      topicsData.push({ slug, title: slug });
    }
  }
  
  // Сортируем по алфавиту (по slug)
  topicsData.sort((a, b) => a.slug.localeCompare(b.slug));
  
  const topicSlugs = topicsData.map(t => t.slug);
  
  // Создаем объект с комментариями для справки
  const topicTitles = {};
  topicsData.forEach(t => {
    topicTitles[t.slug] = t.title;
  });
  
  // Генерируем базовую структуру с одной группой "Основное"
  const structure = {
    _comments: {
      description: "Структура групп топиков. Поле '_topicTitles' - справочная информация для удобства редактирования.",
      usage: "Перераспределите slug'и из массива topics между группами. Создавайте новые группы по необходимости."
    },
    _topicTitles: topicTitles,
    groups: [
      {
        id: "main",
        title: "Основное",
        description: "Все темы",
        topics: topicSlugs
      }
    ]
  };
  
  // Сохраняем структуру
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(structure, null, 2), 'utf-8');
  
  console.log(`✅ Структура сохранена в ${OUTPUT_FILE}`);
  console.log(`📊 Всего топиков в группе "Основное": ${topicSlugs.length}`);
  console.log('\n📝 Топики:');
  topicsData.forEach(t => console.log(`  - ${t.slug.padEnd(40)} // ${t.title}`));
  console.log('\n💡 Теперь вы можете отредактировать topics-structure.json:');
  console.log('   - Создать новые группы');
  console.log('   - Перераспределить топики между группами');
  console.log('   - Изменить порядок отображения');
  console.log('   - Поле _topicTitles содержит названия для удобства');
}

// Запускаем генерацию
try {
  generateStructure();
} catch (error) {
  console.error('❌ Ошибка:', error.message);
  process.exit(1);
}
