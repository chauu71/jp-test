export type SkillId = 'grammar' | 'listening' | 'reading' | 'vocabulary' | 'kanji';

export type SourceId = 'japanesetest4you' | 'jlptpracticetest' | 'thejapanesepage' | 'jlptsuccess';

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface SkillDefinition {
  id: SkillId;
  label: string;
  shortLabel: string;
  japaneseLabel: string;
  description: string;
  level: JlptLevel;
}

export interface SourceDefinition {
  id: SourceId;
  label: string;
  shortLabel: string;
  url: string;
}
