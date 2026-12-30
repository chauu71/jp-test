import type { Lesson } from '../../../types';
import batch1 from './batch1.json';

export const TJP_LISTENING_LESSONS: Lesson[] = [...(batch1 as unknown as Lesson[])].sort(
  (a, b) => a.exerciseNumber - b.exerciseNumber
);
