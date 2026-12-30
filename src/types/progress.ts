import type { SkillId } from './skills';

export type ActiveView =
  | { kind: 'lesson'; skill: SkillId; lessonId: string }
  | { kind: 'skill-empty'; skill: SkillId }
  | { kind: 'review' };

export interface StudyProgress {
  /** Selected option (1-4) keyed by globally unique question id */
  answers: Record<string, number>;
  /** Question IDs previously answered incorrectly (persists until marked mastered) */
  wrongIds: string[];
  /** Question IDs manually bookmarked by the user */
  bookmarkedIds: string[];
  /** Whether Furigana (hiragana above kanji) is shown */
  showFurigana: boolean;
  /** Currently selected skill tab in the sidebar */
  activeSkill: SkillId;
  /** Last opened lesson ID per skill for seamless switching */
  lastLessonBySkill: Partial<Record<SkillId, string>>;
  /** Whether the user is currently viewing the Review pool */
  isReviewOpen: boolean;
  /** Whether Focus Mode (1 question per screen) is enabled */
  focusMode: boolean;
}
