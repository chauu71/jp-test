import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { Lesson, ReadingPassage } from '../../types';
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

  const passagesByStartQuestion = useMemo(() => {
    const map = new Map<number, ReadingPassage[]>();
    const allPassages: ReadingPassage[] = [
      ...(lesson.passage ? [lesson.passage] : []),
      ...(lesson.passages ?? []),
    ];
    for (const p of allPassages) {
      const startNum = p.questionNumbers[0];
      if (typeof startNum === 'number') {
        const list = map.get(startNum) ?? [];
        list.push(p);
        map.set(startNum, list);
      }
    }
    return map;
  }, [lesson.passage, lesson.passages]);

  const allVisibleOpen =
    lesson.questions.length > 0 && lesson.questions.every((q) => Boolean(openAnswers[q.id]));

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
          {lesson.transcriptPdfUrl && (
            <a
              href={lesson.transcriptPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="action-btn is-primary"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={14} />
              <span>Mở Script PDF</span>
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
        {lesson.questions.map((question) => {
          const startingPassages = passagesByStartQuestion.get(question.number) ?? [];

          return (
            <React.Fragment key={question.id}>
              {startingPassages.map((passage, pIdx) => (
                <ClozePassageCard
                  key={`${lesson.id}-p-${question.number}-${pIdx}`}
                  passage={passage}
                  showFurigana={showFurigana}
                />
              ))}
              <QuestionCard
                question={question}
                showFurigana={showFurigana}
                selectedOption={answers[question.id]}
                isBookmarked={bookmarkedSet.has(question.id)}
                isWrongInPool={wrongSet.has(question.id)}
                isAnswerOpen={Boolean(openAnswers[question.id])}
                transcriptPdfUrl={lesson.transcriptPdfUrl}
                onSelectOption={onSelectOption}
                onToggleAnswer={onToggleAnswer}
                onToggleBookmark={onToggleBookmark}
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
