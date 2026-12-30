import type { Lesson } from '../../types';
import batch1 from './batch1.json';
import batch2 from './batch2.json';

export const LISTENING_LESSONS: Lesson[] = [
  ...(batch1 as unknown as Omit<Lesson, 'sourceId'>[]),
  ...(batch2 as unknown as Omit<Lesson, 'sourceId'>[]),
]
  .sort((a, b) => a.exerciseNumber - b.exerciseNumber)
  .map((lesson) => ({
    ...lesson,
    title: `Bộ ${String(lesson.exerciseNumber).padStart(2, '0')}`,
    sourceId: 'japanesetest4you' as const,
  }));
