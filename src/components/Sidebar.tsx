import React from 'react';
import { Bookmark, X } from 'lucide-react';
import type { Exercise } from '../types';

interface SidebarProps {
  exercises: Exercise[];
  activeView: number | 'review';
  answers: Record<string, number>;
  reviewCount: number;
  isOpen: boolean;
  onSelectView: (view: number | 'review') => void;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  exercises,
  activeView,
  answers,
  reviewCount,
  isOpen,
  onSelectView,
  onClose,
}) => {
  const totalQuestions = exercises.reduce((sum, ex) => sum + ex.questions.length, 0);
  const totalAnswered = exercises.reduce(
    (sum, ex) => sum + ex.questions.filter((q) => typeof answers[q.id] === 'number').length,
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
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Danh sách bài học">
        <div className="sidebar-header">
          <div className="brand-row">
            <div className="brand-title-wrap">
              <div className="brand-mark" aria-hidden="true">
                文
              </div>
              <div>
                <div className="brand-name">JLPT N5 Ngữ Pháp</div>
                <div className="brand-sub">26 bài · Furigana &amp; Giải thích</div>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Đóng danh sách bài"
            >
              <X size={20} />
            </button>
          </div>

          <div className="overall-progress">
            <div className="overall-progress-meta">
              <span>Tiến độ chung</span>
              <span>
                {totalAnswered}/{totalQuestions} câu ({progressPercent}%)
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            id="nav-review"
            type="button"
            className={`review-nav-btn ${activeView === 'review' ? 'is-active' : ''}`}
            onClick={() => {
              onSelectView('review');
              onClose();
            }}
          >
            <span className="review-nav-left">
              <Bookmark size={16} />
              <span>Ôn câu sai &amp; Đánh dấu</span>
            </span>
            <span className="review-count-badge">{reviewCount}</span>
          </button>

          <div className="nav-section-label">26 Bài Grammar Test</div>

          <div className="lesson-list">
            {exercises.map((ex) => {
              const answeredCount = ex.questions.filter(
                (q) => typeof answers[q.id] === 'number'
              ).length;
              const correctCount = ex.questions.filter(
                (q) => answers[q.id] === q.correctOption
              ).length;

              const isAllDone = answeredCount === ex.questions.length;
              const isPerfect = isAllDone && correctCount === ex.questions.length;

              return (
                <button
                  key={ex.exerciseNumber}
                  id={`nav-ex-${ex.exerciseNumber}`}
                  type="button"
                  className={`lesson-item ${activeView === ex.exerciseNumber ? 'is-active' : ''}`}
                  onClick={() => {
                    onSelectView(ex.exerciseNumber);
                    onClose();
                  }}
                >
                  <span className="lesson-item-left">
                    <span
                      className={`lesson-dot ${
                        isAllDone ? 'is-done' : answeredCount > 0 ? 'is-partial' : ''
                      }`}
                    />
                    <span>{ex.title}</span>
                  </span>

                  {answeredCount > 0 && (
                    <span className={`lesson-score-pill ${isPerfect ? 'is-perfect' : ''}`}>
                      {correctCount}/{ex.questions.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
};
