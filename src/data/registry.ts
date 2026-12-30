import type {
  Lesson,
  QuestionLookupItem,
  SkillDefinition,
  SkillId,
  SourceDefinition,
  SourceId,
} from '../types';
import { GRAMMAR_LESSONS } from './grammar';
import { JLPTPT_GRAMMAR_LESSONS } from './jlptpt/grammar';
import { JLPTPT_KANJI_LESSONS } from './jlptpt/kanji';
import { JLPTPT_READING_LESSONS } from './jlptpt/reading';
import { JLPTPT_VOCABULARY_LESSONS } from './jlptpt/vocabulary';
import { JLPTS_GRAMMAR_LESSONS } from './jlptsuccess/grammar';
import { JLPTS_KANJI_LESSONS } from './jlptsuccess/kanji';
import { JLPTS_LISTENING_LESSONS } from './jlptsuccess/listening';
import { JLPTS_READING_LESSONS } from './jlptsuccess/reading';
import { JLPTS_VOCABULARY_LESSONS } from './jlptsuccess/vocabulary';
import { KANJI_LESSONS } from './kanji';
import { LISTENING_LESSONS } from './listening';
import { READING_LESSONS } from './reading';
import { TJP_LISTENING_LESSONS } from './tjp/listening';
import { TJP_READING_LESSONS } from './tjp/reading';
import { VOCABULARY_LESSONS } from './vocabulary';

export const SOURCES: SourceDefinition[] = [
  {
    id: 'japanesetest4you',
    label: 'JapaneseTest4You',
    shortLabel: 'JT4Y',
    url: 'https://japanesetest4you.com/',
  },
  {
    id: 'jlptpracticetest',
    label: 'JLPT Practice Test',
    shortLabel: 'JLPT PT',
    url: 'https://www.jlptpracticetest.com/n5',
  },
  {
    id: 'thejapanesepage',
    label: 'The Japanese Page',
    shortLabel: 'TJP',
    url: 'https://thejapanesepage.com/jlpt-n5-reading/',
  },
  {
    id: 'jlptsuccess',
    label: 'JLPTSuccess',
    shortLabel: 'JLPTS',
    url: 'https://github.com/gauravhq/JLPTSuccess',
  },
];

export const SOURCE_MAP: Record<SourceId, SourceDefinition> = SOURCES.reduce(
  (acc, source) => {
    acc[source.id] = source;
    return acc;
  },
  {} as Record<SourceId, SourceDefinition>
);

export const SKILLS: SkillDefinition[] = [
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    shortLabel: 'Ngữ pháp',
    japaneseLabel: '文法',
    description: 'Luyện ngữ pháp JLPT N5 kèm Furigana, dịch tiếng Việt và giải thích ngắn gọn.',
    level: 'N5',
  },
  {
    id: 'listening',
    label: 'Nghe hiểu',
    shortLabel: 'Nghe',
    japaneseLabel: '聴解',
    description: 'Luyện nghe JLPT N5 kèm file MP3, chỉnh tốc độ, hình minh họa và Script song ngữ.',
    level: 'N5',
  },
  {
    id: 'reading',
    label: 'Đọc hiểu',
    shortLabel: 'Đọc',
    japaneseLabel: '読解',
    description: 'Luyện đọc hiểu JLPT N5 kèm Furigana, bản dịch từng đoạn và giải thích dẫn chứng.',
    level: 'N5',
  },
  {
    id: 'vocabulary',
    label: 'Từ vựng',
    shortLabel: 'Từ vựng',
    japaneseLabel: '語彙',
    description: 'Luyện từ vựng JLPT N5 (điền từ & câu đồng nghĩa) kèm Furigana và giải thích nghĩa.',
    level: 'N5',
  },
  {
    id: 'kanji',
    label: 'Kanji',
    shortLabel: 'Kanji',
    japaneseLabel: '漢字',
    description: 'Luyện chữ Hán JLPT N5 (cách đọc & viết Kanji) kèm Hán-Việt và mẹo nhớ nhanh.',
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
  grammar: [...GRAMMAR_LESSONS, ...JLPTPT_GRAMMAR_LESSONS, ...JLPTS_GRAMMAR_LESSONS],
  listening: [...LISTENING_LESSONS, ...TJP_LISTENING_LESSONS, ...JLPTS_LISTENING_LESSONS],
  reading: [
    ...READING_LESSONS,
    ...JLPTPT_READING_LESSONS,
    ...TJP_READING_LESSONS,
    ...JLPTS_READING_LESSONS,
  ],
  vocabulary: [...VOCABULARY_LESSONS, ...JLPTPT_VOCABULARY_LESSONS, ...JLPTS_VOCABULARY_LESSONS],
  kanji: [...KANJI_LESSONS, ...JLPTPT_KANJI_LESSONS, ...JLPTS_KANJI_LESSONS],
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
