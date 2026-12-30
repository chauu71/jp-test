import type { Lesson, Question, ReadingPassage } from '../../types';
import batch1 from './batch1.json';
import batch2 from './batch2.json';
import batch3 from './batch3.json';
import batch4 from './batch4.json';
import batch5 from './batch5.json';

interface RawGrammarExercise {
  exerciseNumber: number;
  title: string;
  sourceTitle: string;
  sourceUrl: string;
  passage?: ReadingPassage;
  questions: Question[];
}

const rawBatches: RawGrammarExercise[] = [
  ...(batch1 as RawGrammarExercise[]),
  ...(batch2 as RawGrammarExercise[]),
  ...(batch3 as RawGrammarExercise[]),
  ...(batch4 as RawGrammarExercise[]),
  ...(batch5 as RawGrammarExercise[]),
];

export const GRAMMAR_LESSONS: Lesson[] = rawBatches
  .sort((a, b) => a.exerciseNumber - b.exerciseNumber)
  .map((ex) => ({
    id: `grammar-${String(ex.exerciseNumber).padStart(2, '0')}`,
    skill: 'grammar' as const,
    sourceId: 'japanesetest4you' as const,
    exerciseNumber: ex.exerciseNumber,
    title: `Bộ ${String(ex.exerciseNumber).padStart(2, '0')}`,
    sourceTitle: ex.sourceTitle,
    sourceUrl: ex.sourceUrl,
    passage: ex.passage,
    questions: ex.questions,
  }));
