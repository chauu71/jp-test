import React from 'react';
import { BookOpen, BookText, Headphones, Languages, PenLine } from 'lucide-react';
import type { SkillId } from '../../types';

interface SkillIconProps {
  skill: SkillId;
  size?: number;
}

export const SkillIcon: React.FC<SkillIconProps> = ({ skill, size = 16 }) => {
  switch (skill) {
    case 'grammar':
      return <BookText size={size} />;
    case 'listening':
      return <Headphones size={size} />;
    case 'reading':
      return <BookOpen size={size} />;
    case 'vocabulary':
      return <Languages size={size} />;
    case 'kanji':
      return <PenLine size={size} />;
  }
};
