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

  const heading = isReviewOpen
    ? 'Ôn tập câu sai & Đánh dấu'
    : activeLesson
      ? `${activeLesson.title} — ${skillMeta.label} ${skillMeta.level}`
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
            aria-label="Mở danh sách bài học"
          >
            <Menu size={20} />
          </button>

          {!isReviewOpen && (
            <span className="topbar-skill-pill">
              <SkillIcon skill={activeSkill} size={13} />
              <span>{skillMeta.shortLabel}</span>
            </span>
          )}

          <h1 className="topbar-heading">{heading}</h1>

          {sourceMeta && !isReviewOpen && (
            <span className="topbar-source-pill" title={`Nguồn: ${sourceMeta.label}`}>
              <Globe size={12} />
              <span>{sourceMeta.label}</span>
            </span>
          )}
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
