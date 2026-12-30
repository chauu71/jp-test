import React from 'react';
import { Globe, Menu } from 'lucide-react';
import { LESSONS_BY_SKILL, SKILLS, SKILL_MAP, SOURCE_MAP } from '../../data/registry';
import type { Lesson, SkillId } from '../../types';
import { SkillIcon } from '../shared/SkillIcon';

interface TopbarProps {
  activeSkill: SkillId;
  activeLesson: Lesson | null;
  isReviewOpen: boolean;
  showFurigana: boolean;
  onOpenMenu: () => void;
  onToggleFurigana: () => void;
  onSelectSkill: (skill: SkillId) => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  activeSkill,
  activeLesson,
  isReviewOpen,
  showFurigana,
  onOpenMenu,
  onToggleFurigana,
  onSelectSkill,
}) => {
  const skillMeta = SKILL_MAP[activeSkill];
  const sourceMeta = activeLesson ? SOURCE_MAP[activeLesson.sourceId] : null;

  const groupLine = isReviewOpen
    ? 'Ôn tập cá nhân'
    : sourceMeta
      ? sourceMeta.label
      : `${skillMeta.label} ${skillMeta.level}`;

  const lessonLine = isReviewOpen
    ? 'Câu sai & Đánh dấu'
    : activeLesson
      ? `${activeLesson.title} · ${skillMeta.label} ${skillMeta.level}`
      : `${skillMeta.label} ${skillMeta.level}`;

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <button
            id="open-menu-btn"
            type="button"
            className="menu-btn"
            onClick={onOpenMenu}
            aria-label="Mở danh sách bộ đề"
          >
            <Menu size={20} />
          </button>

          <div className="topbar-title-stack">
            <div className="topbar-group-line">
              {sourceMeta && !isReviewOpen && <Globe size={12} />}
              <span>{groupLine}</span>
            </div>
            <h1 className="topbar-heading">{lessonLine}</h1>
          </div>
        </div>

        <div className="topbar-controls">
          <button
            id="toggle-furigana-btn"
            type="button"
            className={`furigana-toggle ${showFurigana ? 'is-on' : ''}`}
            onClick={onToggleFurigana}
            aria-pressed={showFurigana}
            title="Bật hoặc tắt Hiragana trên đầu chữ Kanji"
          >
            <span className="furigana-sample">漢</span>
            <span>
              Furigana
              <span className="furigana-label-full">: {showFurigana ? 'Bật' : 'Tắt'}</span>
            </span>
          </button>
        </div>
      </header>

      <div className="mobile-skill-bar" role="tablist" aria-label="Chuyển nhanh kỹ năng">
        {SKILLS.map((skill) => {
          const isSelected = !isReviewOpen && activeSkill === skill.id;
          const count = LESSONS_BY_SKILL[skill.id].length;
          return (
            <button
              key={skill.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`mobile-skill-chip ${isSelected ? 'is-active' : ''}`}
              onClick={() => onSelectSkill(skill.id)}
            >
              <SkillIcon skill={skill.id} size={14} />
              <span>
                {skill.shortLabel}
                {count > 0 ? ` (${count})` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
};
