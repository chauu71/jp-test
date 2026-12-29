import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  ListOrdered,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { Lesson } from '../../types';
import { buildLessonBlocks, shuffleArray } from '../../utils/shuffle';
import { AudioPlayerCard } from '../shared/AudioPlayerCard';
import { ClozePassageCard } from '../shared/ClozePassageCard';
import { QuestionCard } from '../shared/QuestionCard';
import { VocabGlossaryCard } from '../shared/VocabGlossaryCard';

interface LessonViewProps {
  lesson: Lesson;
  lessonIndex: number;
  totalLessons: number;
  showFurigana: boolean;
  answers: Record<string, number>;
  bookmarkedSet: Set<string>;
  wrongSet: Set<string>;
  openAnswers: Record<string, boolean>;
  onSelectOption: (questionId: string, optionNumber: number) => void;
  onToggleAnswer: (questionId: string) => void;
  onToggleAllAnswers: () => void;
  onToggleBookmark: (questionId: string) => void;
  onResetLesson: (lesson: Lesson) => void;
  onPrevLesson: () => void;
  onNextLesson: () => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  lessonIndex,
  totalLessons,
  showFurigana,
  answers,
  bookmarkedSet,
  wrongSet,
  openAnswers,
  onSelectOption,
  onToggleAnswer,
  onToggleAllAnswers,
  onToggleBookmark,
  onResetLesson,
  onPrevLesson,
  onNextLesson,
}) => {
  const originalBlocks = useMemo(() => buildLessonBlocks(lesson), [lesson]);
  const [shuffledKeys, setShuffledKeys] = useState<string[] | null>(null);

  // Reset shuffle whenever user switches to another lesson
  useEffect(() => {
    setShuffledKeys(null);
  }, [lesson.id]);

  const displayedBlocks = useMemo(() => {
    if (!shuffledKeys) return originalBlocks;
    const byKey = new Map(originalBlocks.map((b) => [b.key, b]));
    const ordered = shuffledKeys
      .map((k) => byKey.get(k))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
    return ordered.length === originalBlocks.length ? ordered : originalBlocks;
  }, [originalBlocks, shuffledKeys]);

  const isShuffled = shuffledKeys !== null;
  const canShuffle = originalBlocks.length > 1;

  const handleShuffle = () => {
    const currentKeys = displayedBlocks.map((b) => b.key);
    setShuffledKeys(shuffleArray(currentKeys));
  };

  const handleRestoreOrder = () => {
    setShuffledKeys(null);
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
          {canShuffle && (
            <button
              id="shuffle-questions-btn"
              type="button"
              className={`action-btn ${isShuffled ? 'is-active-pill' : ''}`}
              onClick={handleShuffle}
              title={
                isShuffled
                  ? 'Bấm lại để xáo trộn theo thứ tự ngẫu nhiên mới'
                  : 'Xáo trộn thứ tự các câu trong bài'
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

          <button
            id="toggle-all-answers-btn"
            type="button"
            className="action-btn is-primary"
            onClick={onToggleAllAnswers}
          >
            {allVisibleOpen ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{allVisibleOpen ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}</span>
          </button>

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

      <nav className="lesson-pager" aria-label="Chuyển bài học">
        <button
          id="prev-exercise-btn"
          type="button"
          className="pager-btn"
          disabled={lessonIndex <= 0}
          onClick={onPrevLesson}
        >
          <ChevronLeft size={18} />
          <span>Bài trước</span>
        </button>

        <button
          id="next-exercise-btn"
          type="button"
          className="pager-btn is-next"
          disabled={lessonIndex >= totalLessons - 1}
          onClick={onNextLesson}
        >
          <span>Bài tiếp theo</span>
          <ChevronRight size={18} />
        </button>
      </nav>
    </>
  );
};
