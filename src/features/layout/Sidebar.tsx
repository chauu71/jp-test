import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Bookmark, ChevronDown, ChevronRight, Globe, X } from 'lucide-react';
import { ALL_LESSONS, LESSONS_BY_SKILL, SKILLS, SKILL_MAP, SOURCES } from '../../data/registry';
import type { Lesson, SkillId, SourceDefinition, SourceId } from '../../types';
import { SkillIcon } from '../shared/SkillIcon';

interface SidebarProps {
  activeSkill: SkillId;
  activeLessonId?: string;
  isReviewOpen: boolean;
  answers: Record<string, number>;
  reviewCount: number;
  isOpen: boolean;
  onSelectSkill: (skill: SkillId) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenReview: () => void;
  onClose: () => void;
}

interface SourceGroup {
  source: SourceDefinition;
  lessons: Lesson[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSkill,
  activeLessonId,
  isReviewOpen,
  answers,
  reviewCount,
  isOpen,
  onSelectSkill,
  onSelectLesson,
  onOpenReview,
  onClose,
}) => {
  const [sourceFilter, setSourceFilter] = useState<SourceId | 'all'>('all');
  const [collapsedSources, setCollapsedSources] = useState<Partial<Record<SourceId, boolean>>>({});

  useEffect(() => {
    setSourceFilter('all');
  }, [activeSkill]);

  const toggleSourceGroup = (sourceId: SourceId) => {
    setCollapsedSources((prev) => ({ ...prev, [sourceId]: !prev[sourceId] }));
  };

  const skillMeta = SKILL_MAP[activeSkill];
  const skillLessons = LESSONS_BY_SKILL[activeSkill];

  const sourceGroups: SourceGroup[] = useMemo(() => {
    return SOURCES.map((source) => ({
      source,
      lessons: skillLessons.filter((l) => l.sourceId === source.id),
    })).filter((g) => g.lessons.length > 0);
  }, [skillLessons]);

  const visibleGroups = useMemo(() => {
    if (sourceFilter === 'all') return sourceGroups;
    return sourceGroups.filter((g) => g.source.id === sourceFilter);
  }, [sourceGroups, sourceFilter]);

  const totalQuestions = skillLessons.reduce((sum, lesson) => sum + lesson.questions.length, 0);
  const totalAnswered = skillLessons.reduce(
    (sum, lesson) =>
      sum + lesson.questions.filter((q) => typeof answers[q.id] === 'number').length,
    0
  );
  const progressPercent = totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Điều hướng kỹ năng và bài học">
        <div className="sidebar-header">
          <div className="brand-row">
            <div className="brand-title-wrap">
              <div className="brand-mark" aria-hidden="true">
                日
              </div>
              <div>
                <div className="brand-name">JLPT N5 Practice</div>
                <div className="brand-sub">5 kỹ năng · {ALL_LESSONS.length} bộ luyện thi</div>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Đóng danh sách bộ đề"
            >
              <X size={20} />
            </button>
          </div>

          <div className="skill-switcher" role="tablist" aria-label="Chọn kỹ năng">
            {SKILLS.map((skill) => {
              const count = LESSONS_BY_SKILL[skill.id].length;
              const isSelected = !isReviewOpen && activeSkill === skill.id;
              return (
                <button
                  key={skill.id}
                  id={`skill-tab-${skill.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`skill-tab-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => {
                    onSelectSkill(skill.id);
                    if (count === 0) onClose();
                  }}
                >
                  <span className="skill-tab-left">
                    <SkillIcon skill={skill.id} size={14} />
                    <span>{skill.shortLabel}</span>
                  </span>
                  <span className={`skill-tab-count ${count === 0 ? 'is-empty' : ''}`}>
                    {count > 0 ? count : '—'}
                  </span>
                </button>
              );
            })}
          </div>

          {totalQuestions > 0 && (
            <div className="overall-progress">
              <div className="overall-progress-meta">
                <span>Tiến độ {skillMeta.label.toLowerCase()}</span>
                <span>
                  {totalAnswered}/{totalQuestions} câu ({progressPercent}%)
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          <a href="./tai-lieu/" className="review-nav-btn" style={{ textDecoration: 'none' }}>
            <BookOpen size={17} /> Tài liệu <ChevronRight size={16} />
          </a>
          <button
            id="nav-review"
            type="button"
            className={`review-nav-btn ${isReviewOpen ? 'is-active' : ''}`}
            onClick={() => {
              onOpenReview();
              onClose();
            }}
          >
            <span className="review-nav-left">
              <Bookmark size={16} />
              <span>Ôn câu sai &amp; Đánh dấu</span>
            </span>
            <span className="review-count-badge">{reviewCount}</span>
          </button>

          <div className="nav-section-label">
            <span>
              {skillMeta.label} ({skillLessons.length} bộ)
            </span>
            <span className="nav-section-jp">{skillMeta.japaneseLabel}</span>
          </div>

          {sourceGroups.length > 1 && (
            <div className="source-filter-bar" role="tablist" aria-label="Lọc theo nguồn">
              <button
                id="source-filter-all"
                type="button"
                role="tab"
                aria-selected={sourceFilter === 'all'}
                className={`source-filter-pill ${sourceFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setSourceFilter('all')}
              >
                Tất cả
              </button>
              {sourceGroups.map(({ source, lessons }) => (
                <button
                  key={source.id}
                  id={`source-filter-${source.id}`}
                  type="button"
                  role="tab"
                  aria-selected={sourceFilter === source.id}
                  className={`source-filter-pill ${sourceFilter === source.id ? 'is-active' : ''}`}
                  onClick={() => setSourceFilter(source.id)}
                >
                  {source.shortLabel} ({lessons.length})
                </button>
              ))}
            </div>
          )}

          {skillLessons.length === 0 ? (
            <div className="sidebar-empty-hint">
              Chưa có bộ {skillMeta.label.toLowerCase()}. Khung giao diện đã sẵn sàng để nạp bộ mới bất cứ lúc nào.
            </div>
          ) : (
            <div className="source-groups">
              {visibleGroups.map(({ source, lessons }) => {
                const isCollapsed = Boolean(collapsedSources[source.id]);
                return (
                  <div key={source.id} className="source-group">
                    <button
                      id={`source-group-toggle-${source.id}`}
                      type="button"
                      className={`source-group-header ${isCollapsed ? 'is-collapsed' : ''}`}
                      onClick={() => toggleSourceGroup(source.id)}
                      aria-expanded={!isCollapsed}
                    >
                      <span className="source-group-title">
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                        <Globe size={12} />
                        <span>{source.label}</span>
                      </span>
                      <span className="source-group-count">{lessons.length} bộ</span>
                    </button>

                    {!isCollapsed && (
                      <div className="lesson-list">
                        {lessons.map((lesson) => {
                          const answeredCount = lesson.questions.filter(
                            (q) => typeof answers[q.id] === 'number'
                          ).length;
                          const correctCount = lesson.questions.filter(
                            (q) => answers[q.id] === q.correctOption
                          ).length;

                          const isAllDone = answeredCount === lesson.questions.length;
                          const isPerfect = isAllDone && correctCount === lesson.questions.length;
                          const isActive = !isReviewOpen && activeLessonId === lesson.id;

                          return (
                            <button
                              key={lesson.id}
                              id={`nav-${lesson.id}`}
                              type="button"
                              className={`lesson-item ${isActive ? 'is-active' : ''}`}
                              onClick={() => {
                                onSelectLesson(lesson.id);
                                onClose();
                              }}
                            >
                              <span className="lesson-item-left">
                                <span
                                  className={`lesson-dot ${
                                    isAllDone ? 'is-done' : answeredCount > 0 ? 'is-partial' : ''
                                  }`}
                                />
                                <span>{lesson.title}</span>
                              </span>

                              {answeredCount > 0 && (
                                <span
                                  className={`lesson-score-pill ${isPerfect ? 'is-perfect' : ''}`}
                                >
                                  {correctCount}/{lesson.questions.length}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </nav>
      </aside>
    </>
  );
};
