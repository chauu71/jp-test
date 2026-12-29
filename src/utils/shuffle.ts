import type { Lesson, Question, ReadingPassage } from '../types';

export interface QuestionBlock {
  key: string;
  passage?: ReadingPassage;
  questions: Question[];
}

/**
 * Splits a lesson into indivisible blocks:
 * - Questions linked to a Reading/Cloze/Kanji-context passage stay together with their passage.
 * - Standalone questions become 1-question blocks that can shuffle freely.
 */
export function buildLessonBlocks(lesson: Lesson): QuestionBlock[] {
  const allPassages: ReadingPassage[] = [
    ...(lesson.passage ? [lesson.passage] : []),
    ...(lesson.passages ?? []),
  ];

  const blocks: QuestionBlock[] = [];
  const consumed = new Set<number>();

  for (const question of lesson.questions) {
    if (consumed.has(question.number)) continue;

    const matchingPassage = allPassages.find((p) => p.questionNumbers.includes(question.number));
    if (matchingPassage) {
      const groupQuestions = lesson.questions.filter((q) =>
        matchingPassage.questionNumbers.includes(q.number)
      );
      for (const gq of groupQuestions) consumed.add(gq.number);
      blocks.push({
        key: `passage-${matchingPassage.questionNumbers.join('-')}`,
        passage: matchingPassage,
        questions: groupQuestions,
      });
    } else {
      consumed.add(question.number);
      blocks.push({
        key: `q-${question.id}`,
        questions: [question],
      });
    }
  }

  return blocks;
}

/**
 * Fisher-Yates shuffle that guarantees a different order whenever there are >= 2 items.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  if (items.length <= 1) return [...items];

  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Ensure the shuffled order actually differs from the input order
  const isIdentical = copy.every((item, idx) => item === items[idx]);
  if (isIdentical) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }

  return copy;
}
