import type { Lesson, QuestionLookupItem, SkillDefinition, SkillId } from '../types';
import { GRAMMAR_LESSONS } from './grammar';

/**
 * Central skill registry.
 * To add Listening, Reading, or Vocabulary lessons in the future:
 * 1. Add lesson JSON data under `src/data/<skill>/`
 * 2. Import and plug it into `LESSONS_BY_SKILL` below.
 * All UI views (Sidebar, LessonView, AudioPlayerCard, ReadingPassage, ReviewView) work automatically.
 */
export const SKILLS: SkillDefinition[] = [
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    shortLabel: 'Ngữ pháp',
    japaneseLabel: '文法',
    description: '26 bài luyện ngữ pháp JLPT N5 kèm Furigana, dịch tiếng Việt và giải thích ngắn gọn.',
    level: 'N5',
  },
  {
    id: 'listening',
    label: 'Nghe hiểu',
    shortLabel: 'Nghe',
    japaneseLabel: '聴解',
    description: 'Luyện nghe JLPT N5 kèm trình phát âm thanh chỉnh tốc độ, script có Furigana và dịch tiếng Việt.',
    level: 'N5',
  },
  {
    id: 'reading',
    label: 'Đọc hiểu',
    shortLabel: 'Đọc',
    japaneseLabel: '読解',
    description: 'Luyện đọc đoạn văn ngắn, thông báo và hội thoại N5 kèm bản dịch đối chiếu từng đoạn.',
    level: 'N5',
  },
  {
    id: 'vocabulary',
    label: 'Từ vựng & Kanji',
    shortLabel: 'Từ vựng',
    japaneseLabel: '文字・語彙',
    description: 'Luyện từ vựng và chữ Hán cốt lõi JLPT N5 theo từng chủ đề và dạng bài thi.',
    level: 'N5',
  },
];

export const SKILL_MAP: Record<SkillId, SkillDefinition> = SKILLS.reduce(
  (acc, skill) => {
    acc[skill.id] = skill;
    return acc;
  },
  {} as Record<SkillId, SkillDefinition>
);

export const LESSONS_BY_SKILL: Record<SkillId, Lesson[]> = {
  grammar: GRAMMAR_LESSONS,
  listening: [],
  reading: [],
  vocabulary: [],
};

export const ALL_LESSONS: Lesson[] = SKILLS.flatMap((skill) => LESSONS_BY_SKILL[skill.id]);

export const LESSON_MAP: Record<string, Lesson> = {};
export const QUESTION_LOOKUP: Record<string, QuestionLookupItem> = {};

for (const lesson of ALL_LESSONS) {
  LESSON_MAP[lesson.id] = lesson;
  for (const question of lesson.questions) {
    QUESTION_LOOKUP[question.id] = { lesson, question };
  }
}
