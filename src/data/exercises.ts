import type { Exercise, Question } from '../types';
import batch1 from './batch1.json';
import batch2 from './batch2.json';
import batch3 from './batch3.json';
import batch4 from './batch4.json';
import batch5 from './batch5.json';

export const EXERCISES: Exercise[] = [
  ...(batch1 as Exercise[]),
  ...(batch2 as Exercise[]),
  ...(batch3 as Exercise[]),
  ...(batch4 as Exercise[]),
  ...(batch5 as Exercise[]),
].sort((a, b) => a.exerciseNumber - b.exerciseNumber);

export interface QuestionLookupItem {
  exercise: Exercise;
  question: Question;
}

export const QUESTION_LOOKUP: Record<string, QuestionLookupItem> = {};

for (const exercise of EXERCISES) {
  for (const question of exercise.questions) {
    QUESTION_LOOKUP[question.id] = { exercise, question };
  }
}
