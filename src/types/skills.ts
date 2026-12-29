export type SkillId = 'grammar' | 'listening' | 'reading' | 'vocabulary' | 'kanji';

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface SkillDefinition {
  id: SkillId;
  label: string;
  shortLabel: string;
  japaneseLabel: string;
  description: string;
  level: JlptLevel;
}
