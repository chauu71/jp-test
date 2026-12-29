import type { StudyProgress } from '../types';

const STORAGE_KEY = 'jp-test-n5-grammar-progress-v1';

export const DEFAULT_PROGRESS: StudyProgress = {
  answers: {},
  wrongIds: [],
  bookmarkedIds: [],
  showFurigana: true,
  activeView: 1,
};

export function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      showFurigana: typeof parsed.showFurigana === 'boolean' ? parsed.showFurigana : true,
      activeView:
        parsed.activeView === 'review' ||
        (typeof parsed.activeView === 'number' && parsed.activeView >= 1 && parsed.activeView <= 26)
          ? parsed.activeView
          : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StudyProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
