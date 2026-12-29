import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Menu,
  RotateCcw,
} from 'lucide-react';
import { EXERCISES, QUESTION_LOOKUP } from './data/exercises';
import { ClozePassageCard } from './components/ClozePassageCard';
import { QuestionCard } from './components/QuestionCard';
import { Sidebar } from './components/Sidebar';
import type { StudyProgress } from './types';
import { loadProgress, saveProgress } from './utils/storage';

type ReviewFilter = 'all' | 'wrong' | 'bookmarked';

export function App() {
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const wrongSet = useMemo(() => new Set(progress.wrongIds), [progress.wrongIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const reviewIds = useMemo(() => {
    const merged = new Set<string>([...progress.wrongIds, ...progress.bookmarkedIds]);
    return Array.from(merged)
      .filter((id) => Boolean(QUESTION_LOOKUP[id]))
      .sort((a, b) => a.localeCompare(b));
  }, [progress.wrongIds, progress.bookmarkedIds]);

  const filteredReviewIds = useMemo(() => {
    if (reviewFilter === 'wrong') {
      return progress.wrongIds.filter((id) => Boolean(QUESTION_LOOKUP[id])).sort();
    }
    if (reviewFilter === 'bookmarked') {
      return progress.bookmarkedIds.filter((id) => Boolean(QUESTION_LOOKUP[id])).sort();
    }
    return reviewIds;
  }, [reviewFilter, progress.wrongIds, progress.bookmarkedIds, reviewIds]);

  const activeExercise = useMemo(() => {
    if (progress.activeView === 'review') return null;
    return EXERCISES.find((ex) => ex.exerciseNumber === progress.activeView) ?? EXERCISES[0];
  }, [progress.activeView]);

  const handleSelectView = (view: number | 'review') => {
    setProgress((prev) => ({ ...prev, activeView: view }));
    setOpenAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFurigana = () => {
    setProgress((prev) => ({ ...prev, showFurigana: !prev.showFurigana }));
  };

  const handleSelectOption = (questionId: string, optionNumber: number) => {
    const lookup = QUESTION_LOOKUP[questionId];
    if (!lookup) return;
    const isCorrect = lookup.question.correctOption === optionNumber;

    setProgress((prev) => {
      const nextWrongIds =
        !isCorrect && !prev.wrongIds.includes(questionId)
          ? [...prev.wrongIds, questionId]
          : prev.wrongIds;

      return {
        ...prev,
        answers: { ...prev.answers, [questionId]: optionNumber },
        wrongIds: nextWrongIds,
      };
    });
  };

  const handleToggleAnswer = (questionId: string) => {
    setOpenAnswers((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleToggleBookmark = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      const nextBookmarked = exists
        ? prev.bookmarkedIds.filter((id) => id !== questionId)
        : [...prev.bookmarkedIds, questionId];
      return { ...prev, bookmarkedIds: nextBookmarked };
    });
  };

  const handleMarkMastered = (questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongIds: prev.wrongIds.filter((id) => id !== questionId),
    }));
  };

  const handleResetExercise = (exerciseNumber: number) => {
    const ex = EXERCISES.find((item) => item.exerciseNumber === exerciseNumber);
    if (!ex) return;
    const idsToClear = new Set(ex.questions.map((q) => q.id));

    setProgress((prev) => {
      const nextAnswers = { ...prev.answers };
      for (const id of idsToClear) {
        delete nextAnswers[id];
      }
      return { ...prev, answers: nextAnswers };
    });

    setOpenAnswers((prev) => {
      const next = { ...prev };
      for (const id of idsToClear) {
        delete next[id];
      }
      return next;
    });
  };

  const currentQuestionIds = useMemo(() => {
    if (activeExercise) return activeExercise.questions.map((q) => q.id);
    return filteredReviewIds;
  }, [activeExercise, filteredReviewIds]);

  const allVisibleOpen =
    currentQuestionIds.length > 0 && currentQuestionIds.every((id) => Boolean(openAnswers[id]));

  const handleToggleAllAnswers = () => {
    if (allVisibleOpen) {
      setOpenAnswers({});
    } else {
      const next: Record<string, boolean> = {};
      for (const id of currentQuestionIds) {
        next[id] = true;
      }
      setOpenAnswers(next);
    }
  };

  // Exercise stats
  const exerciseStats = useMemo(() => {
    if (!activeExercise) return { answered: 0, correct: 0, wrong: 0, total: 0 };
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of activeExercise.questions) {
      const picked = progress.answers[q.id];
      if (typeof picked === 'number') {
        answered += 1;
        if (picked === q.correctOption) correct += 1;
        else wrong += 1;
      }
    }
    return { answered, correct, wrong, total: activeExercise.questions.length };
  }, [activeExercise, progress.answers]);

  return (
    <div className="app-shell">
      <Sidebar
        exercises={EXERCISES}
        activeView={progress.activeView}
        answers={progress.answers}
        reviewCount={reviewIds.length}
        isOpen={isSidebarOpen}
        onSelectView={handleSelectView}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              id="open-menu-btn"
              type="button"
              className="menu-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Mở danh sách bài học"
            >
              <Menu size={20} />
            </button>
            <h1 className="topbar-heading">
              {activeExercise
                ? `${activeExercise.title} — Ngữ pháp JLPT N5`
                : 'Ôn tập câu sai & Đánh dấu'}
            </h1>
          </div>

          <div className="topbar-controls">
            <button
              id="toggle-furigana-btn"
              type="button"
              className={`furigana-toggle ${progress.showFurigana ? 'is-on' : ''}`}
              onClick={handleToggleFurigana}
              aria-pressed={progress.showFurigana}
              title="Bật hoặc tắt Hiragana trên đầu chữ Kanji"
            >
              <span className="furigana-sample">漢</span>
              <span>
                Furigana<span className="furigana-label-full">: {progress.showFurigana ? 'Bật' : 'Tắt'}</span>
              </span>
            </button>
          </div>
        </header>

        <main className="content-wrap">
          {activeExercise ? (
            <>
              <div className="exercise-summary-bar">
                <div className="summary-stats">
                  <span className="stat-chip">
                    Đã làm:{' '}
                    <strong>
                      {exerciseStats.answered}/{exerciseStats.total}
                    </strong>
                  </span>
                  <span className="stat-chip is-correct">
                    Đúng: <strong>{exerciseStats.correct}</strong>
                  </span>
                  {exerciseStats.wrong > 0 && (
                    <span className="stat-chip is-wrong">
                      Sai: <strong>{exerciseStats.wrong}</strong>
                    </span>
                  )}
                </div>

                <div className="summary-actions">
                  <button
                    id="toggle-all-answers-btn"
                    type="button"
                    className="action-btn is-primary"
                    onClick={handleToggleAllAnswers}
                  >
                    {allVisibleOpen ? <EyeOff size={15} /> : <Eye size={15} />}
                    <span>{allVisibleOpen ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}</span>
                  </button>

                  {exerciseStats.answered > 0 && (
                    <button
                      id="reset-exercise-btn"
                      type="button"
                      className="action-btn"
                      onClick={() => handleResetExercise(activeExercise.exerciseNumber)}
                    >
                      <RotateCcw size={14} />
                      <span>Làm lại</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="question-list">
                {activeExercise.questions.map((question) => {
                  const shouldShowPassageBefore =
                    activeExercise.passage &&
                    activeExercise.passage.questionNumbers[0] === question.number;

                  return (
                    <React.Fragment key={question.id}>
                      {shouldShowPassageBefore && activeExercise.passage && (
                        <ClozePassageCard
                          passage={activeExercise.passage}
                          showFurigana={progress.showFurigana}
                        />
                      )}
                      <QuestionCard
                        question={question}
                        showFurigana={progress.showFurigana}
                        selectedOption={progress.answers[question.id]}
                        isBookmarked={bookmarkedSet.has(question.id)}
                        isWrongInPool={wrongSet.has(question.id)}
                        isAnswerOpen={Boolean(openAnswers[question.id])}
                        onSelectOption={handleSelectOption}
                        onToggleAnswer={handleToggleAnswer}
                        onToggleBookmark={handleToggleBookmark}
                      />
                    </React.Fragment>
                  );
                })}
              </div>

              <nav className="lesson-pager" aria-label="Chuyển bài học">
                <button
                  id="prev-exercise-btn"
                  type="button"
                  className="pager-btn"
                  disabled={activeExercise.exerciseNumber <= 1}
                  onClick={() => handleSelectView(activeExercise.exerciseNumber - 1)}
                >
                  <ChevronLeft size={18} />
                  <span>Bài trước</span>
                </button>

                <button
                  id="next-exercise-btn"
                  type="button"
                  className="pager-btn is-next"
                  disabled={activeExercise.exerciseNumber >= EXERCISES.length}
                  onClick={() => handleSelectView(activeExercise.exerciseNumber + 1)}
                >
                  <span>Bài tiếp theo</span>
                  <ChevronRight size={18} />
                </button>
              </nav>
            </>
          ) : (
            <>
              <div className="review-header-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div className="review-tabs" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={reviewFilter === 'all'}
                      className={`review-tab ${reviewFilter === 'all' ? 'is-active' : ''}`}
                      onClick={() => setReviewFilter('all')}
                    >
                      Tất cả ({reviewIds.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={reviewFilter === 'wrong'}
                      className={`review-tab ${reviewFilter === 'wrong' ? 'is-active' : ''}`}
                      onClick={() => setReviewFilter('wrong')}
                    >
                      Câu làm sai ({progress.wrongIds.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={reviewFilter === 'bookmarked'}
                      className={`review-tab ${reviewFilter === 'bookmarked' ? 'is-active' : ''}`}
                      onClick={() => setReviewFilter('bookmarked')}
                    >
                      Đã đánh dấu ({progress.bookmarkedIds.length})
                    </button>
                  </div>

                  {filteredReviewIds.length > 0 && (
                    <button
                      type="button"
                      className="action-btn is-primary"
                      onClick={handleToggleAllAnswers}
                    >
                      {allVisibleOpen ? <EyeOff size={15} /> : <Eye size={15} />}
                      <span>{allVisibleOpen ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}</span>
                    </button>
                  )}
                </div>
              </div>

              {filteredReviewIds.length === 0 ? (
                <div className="empty-state">
                  {reviewFilter === 'bookmarked' ? (
                    <Bookmark size={36} strokeWidth={1.6} />
                  ) : (
                    <CheckCircle2 size={36} strokeWidth={1.6} />
                  )}
                  <h2>Chưa có câu nào cần ôn</h2>
                  <p>
                    Khi bạn chọn nhầm câu nào trong 26 bài học hoặc bấm nút &ldquo;Đánh dấu&rdquo;,
                    câu đó sẽ tự động xuất hiện ở đây để bạn ôn lại.
                  </p>
                </div>
              ) : (
                <div className="question-list">
                  {filteredReviewIds.map((id) => {
                    const entry = QUESTION_LOOKUP[id];
                    if (!entry) return null;
                    const { exercise, question } = entry;
                    const isCloze =
                      question.type === 'cloze' &&
                      exercise.passage &&
                      exercise.passage.questionNumbers.includes(question.number);

                    return (
                      <QuestionCard
                        key={id}
                        question={question}
                        showFurigana={progress.showFurigana}
                        selectedOption={progress.answers[id]}
                        isBookmarked={bookmarkedSet.has(id)}
                        isWrongInPool={wrongSet.has(id)}
                        isAnswerOpen={Boolean(openAnswers[id])}
                        sourceLabel={`${exercise.title} · Câu ${question.number}`}
                        reviewPassage={isCloze ? exercise.passage : undefined}
                        showMasteredButton
                        onSelectOption={handleSelectOption}
                        onToggleAnswer={handleToggleAnswer}
                        onToggleBookmark={handleToggleBookmark}
                        onMarkMastered={handleMarkMastered}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
