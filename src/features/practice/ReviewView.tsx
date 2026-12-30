import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Eye, EyeOff, ListOrdered, Shuffle } from 'lucide-react';
import { LESSONS_BY_SKILL, QUESTION_LOOKUP, SKILLS, SKILL_MAP, SOURCE_MAP } from '../../data/registry';
import type { Lesson, ReadingPassage, SkillId } from '../../types';
import { shuffleArray } from '../../utils/shuffle';
import { QuestionCard } from '../shared/QuestionCard';

type ReviewStatusFilter = 'all' | 'wrong' | 'bookmarked';

interface ReviewViewProps {
  wrongIds: string[];
  bookmarkedIds: string[];
  answers: Record<string, number>;
  showFurigana: boolean;
  openAnswers: Record<string, boolean>;
  onSelectOption: (questionId: string, optionNumber: number) => void;
  onToggleAnswer: (questionId: string) => void;
  onToggleAllVisibleAnswers: (visibleIds: string[]) => void;
  onToggleBookmark: (questionId: string) => void;
  onMarkMastered: (questionId: string) => void;
}

function findMatchingPassage(lesson: Lesson, questionNumber: number): ReadingPassage | undefined {
  if (lesson.passage && lesson.passage.questionNumbers.includes(questionNumber)) {
    return lesson.passage;
  }
  if (lesson.passages) {
    return lesson.passages.find((p) => p.questionNumbers.includes(questionNumber));
  }
  return undefined;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  wrongIds,
  bookmarkedIds,
  answers,
  showFurigana,
  openAnswers,
  onSelectOption,
  onToggleAnswer,
  onToggleAllVisibleAnswers,
  onToggleBookmark,
  onMarkMastered,
}) => {
  const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>('all');
  const [skillFilter, setSkillFilter] = useState<SkillId | 'all'>('all');
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  const wrongSet = useMemo(() => new Set(wrongIds), [wrongIds]);
  const bookmarkedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const activeSkillsWithContent = useMemo(
    () => SKILLS.filter((skill) => LESSONS_BY_SKILL[skill.id].length > 0),
    []
  );

  const allReviewIds = useMemo(() => {
    const merged = new Set<string>([...wrongIds, ...bookmarkedIds]);
    return Array.from(merged)
      .filter((id) => Boolean(QUESTION_LOOKUP[id]))
      .sort((a, b) => a.localeCompare(b));
  }, [wrongIds, bookmarkedIds]);

  const filteredIds = useMemo(() => {
    const base =
      statusFilter === 'wrong'
        ? wrongIds.filter((id) => Boolean(QUESTION_LOOKUP[id])).sort()
        : statusFilter === 'bookmarked'
          ? bookmarkedIds.filter((id) => Boolean(QUESTION_LOOKUP[id])).sort()
          : allReviewIds;

    if (skillFilter === 'all') return base;
    return base.filter((id) => QUESTION_LOOKUP[id]?.lesson.skill === skillFilter);
  }, [statusFilter, skillFilter, wrongIds, bookmarkedIds, allReviewIds]);

  const displayedIds = useMemo(() => {
    if (!shuffledOrder) return filteredIds;
    const validSet = new Set(filteredIds);
    const kept = shuffledOrder.filter((id) => validSet.has(id));
    const keptSet = new Set(kept);
    const extras = filteredIds.filter((id) => !keptSet.has(id));
    return [...kept, ...extras];
  }, [filteredIds, shuffledOrder]);

  const isShuffled = shuffledOrder !== null && filteredIds.length > 1;

  const handleShuffle = () => {
    setShuffledOrder(shuffleArray(displayedIds));
  };

  const handleRestoreOrder = () => {
    setShuffledOrder(null);
  };

  const allVisibleOpen =
    displayedIds.length > 0 && displayedIds.every((id) => Boolean(openAnswers[id]));

  return (
    <>
      <div className="review-header-card">
        <div className="review-header-row">
          <div className="review-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'all'}
              className={`review-tab ${statusFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => {
                setStatusFilter('all');
                setShuffledOrder(null);
              }}
            >
              Tất cả ({allReviewIds.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'wrong'}
              className={`review-tab ${statusFilter === 'wrong' ? 'is-active' : ''}`}
              onClick={() => {
                setStatusFilter('wrong');
                setShuffledOrder(null);
              }}
            >
              Câu làm sai ({wrongIds.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'bookmarked'}
              className={`review-tab ${statusFilter === 'bookmarked' ? 'is-active' : ''}`}
              onClick={() => {
                setStatusFilter('bookmarked');
                setShuffledOrder(null);
              }}
            >
              Đã đánh dấu ({bookmarkedIds.length})
            </button>
          </div>

          {displayedIds.length > 0 && (
            <div className="summary-actions">
              {displayedIds.length > 1 && (
                <button
                  id="review-shuffle-btn"
                  type="button"
                  className={`action-btn ${isShuffled ? 'is-active-pill' : ''}`}
                  onClick={handleShuffle}
                >
                  <Shuffle size={14} />
                  <span>{isShuffled ? 'Xáo trộn lại' : 'Xáo trộn'}</span>
                </button>
              )}

              {isShuffled && (
                <button
                  id="review-restore-order-btn"
                  type="button"
                  className="action-btn"
                  onClick={handleRestoreOrder}
                >
                  <ListOrdered size={14} />
                  <span>Thứ tự gốc</span>
                </button>
              )}

              <button
                type="button"
                className="action-btn is-primary"
                onClick={() => onToggleAllVisibleAnswers(displayedIds)}
              >
                {allVisibleOpen ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>{allVisibleOpen ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}</span>
              </button>
            </div>
          )}
        </div>

        {activeSkillsWithContent.length > 1 && (
          <div className="review-tabs" role="tablist" aria-label="Lọc theo kỹ năng">
            <button
              type="button"
              role="tab"
              aria-selected={skillFilter === 'all'}
              className={`review-tab ${skillFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => {
                setSkillFilter('all');
                setShuffledOrder(null);
              }}
            >
              Mọi kỹ năng
            </button>
            {activeSkillsWithContent.map((skill) => (
              <button
                key={skill.id}
                type="button"
                role="tab"
                aria-selected={skillFilter === skill.id}
                className={`review-tab ${skillFilter === skill.id ? 'is-active' : ''}`}
                onClick={() => {
                  setSkillFilter(skill.id);
                  setShuffledOrder(null);
                }}
              >
                {skill.shortLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      {displayedIds.length === 0 ? (
        <div className="empty-state">
          {statusFilter === 'bookmarked' ? (
            <Bookmark size={36} strokeWidth={1.6} />
          ) : (
            <CheckCircle2 size={36} strokeWidth={1.6} />
          )}
          <h2>Chưa có câu nào cần ôn</h2>
          <p>
            Khi bạn chọn nhầm câu nào trong các bài luyện tập hoặc bấm nút &ldquo;Đánh dấu&rdquo;,
            câu đó sẽ tự động xuất hiện ở đây để bạn ôn lại.
          </p>
        </div>
      ) : (
        <div className="question-list">
          {displayedIds.map((id, idx) => {
            const entry = QUESTION_LOOKUP[id];
            if (!entry) return null;
            const { lesson, question } = entry;
            const skillName = SKILL_MAP[lesson.skill].shortLabel;
            const sourceShort = SOURCE_MAP[lesson.sourceId].shortLabel;
            const matchedPassage = findMatchingPassage(lesson, question.number);
            const prefix = isShuffled ? `#${idx + 1} · ` : '';

            return (
              <QuestionCard
                key={id}
                question={question}
                showFurigana={showFurigana}
                selectedOption={answers[id]}
                isBookmarked={bookmarkedSet.has(id)}
                isWrongInPool={wrongSet.has(id)}
                isAnswerOpen={Boolean(openAnswers[id])}
                sourceLabel={`${prefix}${sourceShort} · ${skillName} · ${lesson.title} · Câu ${question.number}`}
                reviewPassage={matchedPassage}
                showMasteredButton
                onSelectOption={onSelectOption}
                onToggleAnswer={onToggleAnswer}
                onToggleBookmark={onToggleBookmark}
                onMarkMastered={onMarkMastered}
              />
            );
          })}
        </div>
      )}
    </>
  );
};
