import { LESSONS_BY_SKILL, SKILL_MAP } from '../data/registry';
import type { SkillId, StudyProgress } from '../types';

const STORAGE_KEY = 'jp-test-n5-grammar-progress-v1';

const FIRST_GRAMMAR_ID = LESSONS_BY_SKILL.grammar[0]?.id ?? 'grammar-01';

export const DEFAULT_PROGRESS: StudyProgress = {
  answers: {},
  wrongIds: [],
  bookmarkedIds: [],
  showFurigana: true,
  activeSkill: 'grammar',
  lastLessonBySkill: {
    grammar: FIRST_GRAMMAR_ID,
  },
  isReviewOpen: false,
  focusMode: false,
};

interface LegacyProgressShape {
  answers?: Record<string, number>;
  wrongIds?: string[];
  bookmarkedIds?: string[];
  showFurigana?: boolean;
  activeView?: number | 'review';
  activeSkill?: SkillId;
  lastLessonBySkill?: Partial<Record<SkillId, string>>;
  isReviewOpen?: boolean;
  focusMode?: boolean;
}

export function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as LegacyProgressShape;

    const validSkill: SkillId =
      parsed.activeSkill && SKILL_MAP[parsed.activeSkill] ? parsed.activeSkill : 'grammar';

    // Seamless backward compatibility with v1 `activeView`
    let isReviewOpen = typeof parsed.isReviewOpen === 'boolean' ? parsed.isReviewOpen : false;
    const lastLessonBySkill: Partial<Record<SkillId, string>> = {
      grammar: FIRST_GRAMMAR_ID,
      ...(parsed.lastLessonBySkill && typeof parsed.lastLessonBySkill === 'object'
        ? parsed.lastLessonBySkill
        : {}),
    };

    if (parsed.activeView === 'review' && typeof parsed.isReviewOpen !== 'boolean') {
      isReviewOpen = true;
    } else if (
      typeof parsed.activeView === 'number' &&
      parsed.activeView >= 1 &&
      parsed.activeView <= LESSONS_BY_SKILL.grammar.length &&
      !parsed.lastLessonBySkill?.grammar
    ) {
      lastLessonBySkill.grammar = `grammar-${String(parsed.activeView).padStart(2, '0')}`;
    }

    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      showFurigana: typeof parsed.showFurigana === 'boolean' ? parsed.showFurigana : true,
      activeSkill: validSkill,
      lastLessonBySkill,
      isReviewOpen,
      focusMode: typeof parsed.focusMode === 'boolean' ? parsed.focusMode : false,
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
