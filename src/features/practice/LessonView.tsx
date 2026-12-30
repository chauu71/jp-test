import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Focus,
  ListOrdered,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { Lesson, Question, ReadingPassage } from '../../types';
import { buildLessonBlocks, shuffleArray } from '../../utils/shuffle';
import { AudioPlayerCard } from '../shared/AudioPlayerCard';
import { ClozePassageCard } from '../shared/ClozePassageCard';
import { FocusNavigator, type FocusDotItem } from '../shared/FocusNavigator';
import { QuestionCard } from '../shared/QuestionCard';
import { VocabGlossaryCard } from '../shared/VocabGlossaryCard';

interface LessonViewProps {
  lesson: Lesson;
  lessonIndex: number;
  totalLessons: number;
  showFurigana: boolean;
  focusMode: boolean;
  answers: Record<string, number>;
  bookmarkedSet: Set<string>;
  wrongSet: Set<string>;
  openAnswers: Record<string, boolean>;
  onSelectOption: (questionId: string, optionNumber: number) => void;
  onToggleAnswer: (questionId: string) => void;
  onToggleAllAnswers: () => void;
  onToggleFocusMode: () => void;
  onToggleBookmark: (questionId: string) => void;
  onResetLesson: (lesson: Lesson) => void;
  onPrevLesson: () => void;
  onNextLesson: () => void;
}

interface FlatQuestionItem {
  question: Question;
  passage?: ReadingPassage;
  displayNumber: number;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  lessonIndex,
  totalLessons,
  showFurigana,
  focusMode,
  answers,
  bookmarkedSet,
  wrongSet,
  openAnswers,
  onSelectOption,
  onToggleAnswer,
  onToggleAllAnswers,
  onToggleFocusMode,
  onToggleBookmark,
  onResetLesson,
  onPrevLesson,
  onNextLesson,
}) => {
  const originalBlocks = useMemo(() => buildLessonBlocks(lesson), [lesson]);
  const [shuffledKeys, setShuffledKeys] = useState<string[] | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);

  // Reset shuffle and focus cursor whenever user switches to another lesson
  useEffect(() => {
    setShuffledKeys(null);
    setFocusIndex(0);
  }, [lesson.id]);

  const displayedBlocks = useMemo(() => {
    if (!shuffledKeys) return originalBlocks;
    const byKey = new Map(originalBlocks.map((b) => [b.key, b]));
    const ordered = shuffledKeys
      .map((k) => byKey.get(k))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
    return ordered.length === originalBlocks.length ? ordered : originalBlocks;
  }, [originalBlocks, shuffledKeys]);

  const flatItems = useMemo<FlatQuestionItem[]>(() => {
    const items: FlatQuestionItem[] = [];
    let counter = 0;
    for (const block of displayedBlocks) {
      for (const question of block.questions) {
        counter += 1;
        items.push({
          question,
          passage: block.passage,
          displayNumber: counter,
        });
      }
    }
    return items;
  }, [displayedBlocks]);

  const safeFocusIndex = Math.min(focusIndex, Math.max(0, flatItems.length - 1));

  const focusDots = useMemo<FocusDotItem[]>(
    () =>
      flatItems.map((item) => {
        const picked = answers[item.question.id];
        const status =
          typeof picked !== 'number'
            ? 'unanswered'
            : picked === item.question.correctOption
              ? 'correct'
              : 'wrong';
        return {
          id: item.question.id,
          label: String(item.displayNumber),
          status,
        };
      }),
    [flatItems, answers]
  );

  const isShuffled = shuffledKeys !== null;
  const canShuffle = originalBlocks.length > 1;

  const handleShuffle = () => {
    const currentKeys = displayedBlocks.map((b) => b.key);
    setShuffledKeys(shuffleArray(currentKeys));
    setFocusIndex(0);
  };

  const handleRestoreOrder = () => {
    setShuffledKeys(null);
    setFocusIndex(0);
  };

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of lesson.questions) {
      const picked = answers[q.id];
      if (typeof picked === 'number') {
        answered += 1;
        if (picked === q.correctOption) correct += 1;
        else wrong += 1;
      }
    }
    return { answered, correct, wrong, total: lesson.questions.length };
  }, [lesson, answers]);

  const allVisibleOpen =
    lesson.questions.length > 0 && lesson.questions.every((q) => Boolean(openAnswers[q.id]));

  const currentFocusItem = flatItems[safeFocusIndex];
  let displayCounter = 0;

  return (
    <>
      <div className="exercise-summary-bar">
        <div className="summary-stats">
          <span className="stat-chip">
            Đã làm:{' '}
            <strong>
              {stats.answered}/{stats.total}
            </strong>
          </span>
          <span className="stat-chip is-correct">
            Đúng: <strong>{stats.correct}</strong>
          </span>
          {stats.wrong > 0 && (
            <span className="stat-chip is-wrong">
              Sai: <strong>{stats.wrong}</strong>
            </span>
          )}
        </div>

        <div className="summary-actions">
          <button
            id="toggle-focus-mode-btn"
            type="button"
            className={`action-btn ${focusMode ? 'is-active-pill' : ''}`}
            onClick={onToggleFocusMode}
            aria-pressed={focusMode}
            title={
              focusMode
                ? 'Đang ở chế độ tập trung (1 câu / màn hình) — bấm để xem toàn bộ danh sách'
                : 'Bật chế độ tập trung (hiển thị từng câu một)'
            }
          >
            <Focus size={14} />
            <span>Tập trung</span>
          </button>

          {canShuffle && (
            <button
              id="shuffle-questions-btn"
              type="button"
              className={`action-btn ${isShuffled ? 'is-active-pill' : ''}`}
              onClick={handleShuffle}
              title={
                isShuffled
                  ? 'Bấm lại để xáo trộn theo thứ tự ngẫu nhiên mới'
                  : 'Xáo trộn thứ tự các câu trong bộ'
              }
            >
              <Shuffle size={14} />
              <span>{isShuffled ? 'Xáo trộn lại' : 'Xáo trộn'}</span>
            </button>
          )}

          {isShuffled && (
            <button
              id="restore-order-btn"
              type="button"
              className="action-btn"
              onClick={handleRestoreOrder}
              title="Khôi phục thứ tự câu ban đầu"
            >
              <ListOrdered size={14} />
              <span>Thứ tự gốc</span>
            </button>
          )}

          {lesson.transcriptPdfUrl && (
            <a
              href={lesson.transcriptPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="action-btn"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={14} />
              <span>PDF gốc</span>
            </a>
          )}

          {!focusMode && (
            <button
              id="toggle-all-answers-btn"
              type="button"
              className="action-btn is-primary"
              onClick={onToggleAllAnswers}
            >
              {allVisibleOpen ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{allVisibleOpen ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}</span>
            </button>
          )}

          {stats.answered > 0 && (
            <button
              id="reset-exercise-btn"
              type="button"
              className="action-btn"
              onClick={() => onResetLesson(lesson)}
            >
              <RotateCcw size={14} />
              <span>Làm lại</span>
            </button>
          )}
        </div>
      </div>

      {lesson.vocabulary && lesson.vocabulary.length > 0 && (
        <VocabGlossaryCard items={lesson.vocabulary} showFurigana={showFurigana} />
      )}

      {lesson.audio && <AudioPlayerCard audio={lesson.audio} showFurigana={showFurigana} />}

      {focusMode && currentFocusItem ? (
        <FocusNavigator
          currentIndex={safeFocusIndex}
          total={flatItems.length}
          dots={focusDots}
          onSelectIndex={setFocusIndex}
          onPrev={() => setFocusIndex((i) => Math.max(0, i - 1))}
          onNext={() => setFocusIndex((i) => Math.min(flatItems.length - 1, i + 1))}
          onNextLesson={onNextLesson}
          hasNextLesson={lessonIndex < totalLessons - 1}
        >
          {currentFocusItem.passage && (
            <ClozePassageCard passage={currentFocusItem.passage} showFurigana={showFurigana} />
          )}
          <QuestionCard
            key={currentFocusItem.question.id}
            question={currentFocusItem.question}
            showFurigana={showFurigana}
            selectedOption={answers[currentFocusItem.question.id]}
            isBookmarked={bookmarkedSet.has(currentFocusItem.question.id)}
            isWrongInPool={wrongSet.has(currentFocusItem.question.id)}
            isAnswerOpen={Boolean(openAnswers[currentFocusItem.question.id])}
            sourceLabel={
              isShuffled
                ? `#${currentFocusItem.displayNumber} · Câu ${currentFocusItem.question.number}`
                : undefined
            }
            onSelectOption={onSelectOption}
            onToggleAnswer={onToggleAnswer}
            onToggleBookmark={onToggleBookmark}
          />
        </FocusNavigator>
      ) : (
        <div className="question-list">
          {displayedBlocks.map((block) => (
            <React.Fragment key={block.key}>
              {block.passage && (
                <ClozePassageCard passage={block.passage} showFurigana={showFurigana} />
              )}
              {block.questions.map((question) => {
                displayCounter += 1;
                const shuffledLabel = isShuffled
                  ? `#${displayCounter} · Câu ${question.number}`
                  : undefined;

                return (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    showFurigana={showFurigana}
                    selectedOption={answers[question.id]}
                    isBookmarked={bookmarkedSet.has(question.id)}
                    isWrongInPool={wrongSet.has(question.id)}
                    isAnswerOpen={Boolean(openAnswers[question.id])}
                    sourceLabel={shuffledLabel}
                    onSelectOption={onSelectOption}
                    onToggleAnswer={onToggleAnswer}
                    onToggleBookmark={onToggleBookmark}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      )}

      <nav className="lesson-pager" aria-label="Chuyển bộ đề">
        <button
          id="prev-exercise-btn"
          type="button"
          className="pager-btn"
          disabled={lessonIndex <= 0}
          onClick={onPrevLesson}
        >
          <ChevronLeft size={18} />
          <span>Bộ trước</span>
        </button>

        <button
          id="next-exercise-btn"
          type="button"
          className="pager-btn is-next"
          disabled={lessonIndex >= totalLessons - 1}
          onClick={onNextLesson}
        >
          <span>Bộ tiếp theo</span>
          <ChevronRight size={18} />
        </button>
      </nav>
    </>
  );
};
