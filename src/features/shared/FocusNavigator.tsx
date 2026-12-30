import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface FocusDotItem {
  id: string;
  label: string;
  status: 'unanswered' | 'correct' | 'wrong';
}

interface FocusNavigatorProps {
  currentIndex: number;
  total: number;
  dots: FocusDotItem[];
  onSelectIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onNextLesson?: () => void;
  hasNextLesson?: boolean;
  children: React.ReactNode;
}

export const FocusNavigator: React.FC<FocusNavigatorProps> = ({
  currentIndex,
  total,
  dots,
  onSelectIndex,
  onPrev,
  onNext,
  onNextLesson,
  hasNextLesson = false,
  children,
}) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeDotRef = useRef<HTMLButtonElement | null>(null);

  // Keep active question dot centered inside the horizontal strip
  useEffect(() => {
    activeDotRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [currentIndex]);

  // Keyboard navigation (ArrowLeft / ArrowRight) when not typing in an input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onPrev();
      } else if (e.key === 'ArrowRight' && currentIndex < total - 1) {
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, total, onPrev, onNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Require clear horizontal swipe so vertical scrolling is never hijacked
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;

    if (dx < 0 && currentIndex < total - 1) {
      onNext();
    } else if (dx > 0 && currentIndex > 0) {
      onPrev();
    }
  };

  const progressPct = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= total - 1;

  return (
    <div
      className="focus-stage"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="focus-top-bar">
        <div className="focus-counter-row">
          <span className="focus-counter-badge">
            Câu <strong>{currentIndex + 1}</strong> / {total}
          </span>
          <span className="focus-swipe-hint">Vuốt trái / phải hoặc dùng phím ← →</span>
        </div>

        <div className="focus-progress-track" aria-hidden="true">
          <div className="focus-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="focus-dots-strip" role="tablist" aria-label="Chuyển nhanh đến câu hỏi">
          {dots.map((dot, idx) => {
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={dot.id}
                ref={isCurrent ? activeDotRef : null}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                className={`focus-dot is-${dot.status} ${isCurrent ? 'is-current' : ''}`}
                onClick={() => onSelectIndex(idx)}
                title={`Câu ${dot.label}`}
              >
                {dot.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="focus-card-slot">{children}</div>

      <nav className="focus-nav-bar" aria-label="Điều hướng câu hỏi trong chế độ tập trung">
        <button
          id="focus-prev-btn"
          type="button"
          className="focus-nav-btn"
          disabled={isFirst}
          onClick={onPrev}
        >
          <ChevronLeft size={18} />
          <span>Câu trước</span>
        </button>

        <span className="focus-nav-step" aria-live="polite">
          {currentIndex + 1} / {total}
        </span>

        {isLast && hasNextLesson && onNextLesson ? (
          <button
            id="focus-next-lesson-btn"
            type="button"
            className="focus-nav-btn is-primary"
            onClick={onNextLesson}
          >
            <span>Bộ tiếp theo</span>
            <ChevronRight size={18} />
          </button>
        ) : (
          <button
            id="focus-next-btn"
            type="button"
            className="focus-nav-btn is-primary"
            disabled={isLast}
            onClick={onNext}
          >
            <span>Câu sau</span>
            <ChevronRight size={18} />
          </button>
        )}
      </nav>
    </div>
  );
};
