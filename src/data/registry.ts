import type { Lesson, QuestionLookupItem, SkillDefinition, SkillId } from '../types';
import { GRAMMAR_LESSONS } from './grammar';
import { KANJI_LESSONS } from './kanji';
import { LISTENING_LESSONS } from './listening';
import { READING_LESSONS } from './reading';
import { VOCABULARY_LESSONS } from './vocabulary';

export const SKILLS: SkillDefinition[] = [
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    shortLabel: 'Ngữ pháp',
    japaneseLabel: '文法',
    description: '26 bài ngữ pháp JLPT N5 kèm Furigana, dịch tiếng Việt và giải thích ngắn gọn.',
    level: 'N5',
  },
  {
    id: 'listening',
    label: 'Nghe hiểu',
    shortLabel: 'Nghe',
    japaneseLabel: '聴解',
    description: '43 bài nghe JLPT N5 kèm file MP3, chỉnh tốc độ, hình minh họa, từ mới và Script PDF.',
    level: 'N5',
  },
  {
    id: 'reading',
    label: 'Đọc hiểu',
    shortLabel: 'Đọc',
    japaneseLabel: '読解',
    description: '14 bài đọc hiểu JLPT N5 kèm Furigana, bản dịch từng đoạn và giải thích dẫn chứng.',
    level: 'N5',
  },
  {
    id: 'vocabulary',
    label: 'Từ vựng',
    shortLabel: 'Từ vựng',
    japaneseLabel: '語彙',
    description: '24 bài từ vựng JLPT N5 (điền từ & câu đồng nghĩa) kèm Furigana và giải thích nghĩa.',
    level: 'N5',
  },
  {
    id: 'kanji',
    label: 'Kanji',
    shortLabel: 'Kanji',
    japaneseLabel: '漢字',
    description: '19 bài chữ Hán JLPT N5 (cách đọc & viết Kanji) kèm Hán-Việt và mẹo nhớ nhanh.',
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
  listening: LISTENING_LESSONS,
  reading: READING_LESSONS,
  vocabulary: VOCABULARY_LESSONS,
  kanji: KANJI_LESSONS,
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
