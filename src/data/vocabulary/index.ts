import type { Lesson } from '../../types';
import batch1 from './batch1.json';
import batch2 from './batch2.json';
import batch3 from './batch3.json';
import batch4 from './batch4.json';

export const VOCABULARY_LESSONS: Lesson[] = [
  ...(batch1 as unknown as Lesson[]),
  ...(batch2 as unknown as Lesson[]),
  ...(batch3 as unknown as Lesson[]),
  ...(batch4 as unknown as Lesson[]),
].sort((a, b) => a.exerciseNumber - b.exerciseNumber);
