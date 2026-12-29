import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  XCircle,
} from 'lucide-react';
import type { Question, ReadingPassage } from '../../types';
import { AudioPlayerCard } from './AudioPlayerCard';
import { ClozePassageCard } from './ClozePassageCard';
import { RubyText } from './RubyText';

interface QuestionCardProps {
  question: Question;
  showFurigana: boolean;
  selectedOption?: number;
  isBookmarked: boolean;
  isWrongInPool: boolean;
  isAnswerOpen: boolean;
  sourceLabel?: string;
  reviewPassage?: ReadingPassage;
  transcriptPdfUrl?: string;
  showMasteredButton?: boolean;
  onSelectOption: (questionId: string, optionNumber: number) => void;
  onToggleAnswer: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onMarkMastered?: (questionId: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  showFurigana,
  selectedOption,
  isBookmarked,
  isWrongInPool,
  isAnswerOpen,
  sourceLabel,
  reviewPassage,
  transcriptPdfUrl,
  showMasteredButton = false,
  onSelectOption,
  onToggleAnswer,
  onToggleBookmark,
  onMarkMastered,
}) => {
  const [showReviewPassage, setShowReviewPassage] = useState(false);

  const hasAnswered = typeof selectedOption === 'number';
  const isCorrect = hasAnswered && selectedOption === question.correctOption;

  const cardStateClass = hasAnswered ? (isCorrect ? 'state-correct' : 'state-wrong') : '';

  const typeBadge =
    question.type === 'star'
      ? 'Sắp xếp câu ★'
      : question.type === 'cloze'
        ? 'Điền vào đoạn văn'
        : question.type === 'listening'
          ? 'Nghe hiểu'
          : question.type === 'reading'
            ? 'Đọc hiểu'
            : question.type === 'kanji'
              ? 'Kanji'
              : question.type === 'vocabulary'
                ? 'Từ vựng'
                : null;

  return (
    <article id={`question-${question.id}`} className={`question-card ${cardStateClass}`}>
      <div className="question-top">
        <div className="question-meta">
          <span className="question-num">
            {sourceLabel ? sourceLabel : `Câu ${question.number}`}
          </span>

          {typeBadge && <span className="question-type-tag">{typeBadge}</span>}

          {hasAnswered && (
            <span className={`question-status-pill ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
              {isCorrect ? (
                <>
                  <CheckCircle2 size={13} /> Đúng
                </>
              ) : (
                <>
                  <XCircle size={13} /> Sai (Đáp án: {question.correctOption})
                </>
              )}
            </span>
          )}
        </div>

        <div className="question-tools">
          {showMasteredButton && isWrongInPool && onMarkMastered && (
            <button
              type="button"
              className="icon-btn is-mastered"
              onClick={() => onMarkMastered(question.id)}
              title="Gỡ khỏi danh sách câu làm sai"
            >
              <Check size={14} />
              Đã thuộc
            </button>
          )}

          <button
            type="button"
            className={`icon-btn ${isBookmarked ? 'is-bookmarked' : ''}`}
            onClick={() => onToggleBookmark(question.id)}
            aria-pressed={isBookmarked}
            title={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu để ôn lại'}
          >
            <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
            <span>{isBookmarked ? 'Đã lưu' : 'Đánh dấu'}</span>
          </button>
        </div>
      </div>

      {reviewPassage && (
        <div className="review-passage-inline">
          <button
            type="button"
            className="action-btn"
            onClick={() => setShowReviewPassage((v) => !v)}
          >
            {showReviewPassage ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {showReviewPassage ? 'Ẩn đoạn văn / ngữ cảnh' : 'Xem đoạn văn / ngữ cảnh'}
          </button>
          {showReviewPassage && (
            <ClozePassageCard passage={reviewPassage} showFurigana={showFurigana} />
          )}
        </div>
      )}

      {question.audio && <AudioPlayerCard audio={question.audio} showFurigana={showFurigana} />}

      {question.imageUrl && (
        <img
          src={question.imageUrl}
          alt={`Hình minh họa câu ${question.number}`}
          className="question-image"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      )}

      <p className="question-prompt">
        <RubyText text={question.prompt} showFurigana={showFurigana} />
      </p>

      {question.type === 'star' && (
        <p className="star-hint">Chọn mảnh ghép đúng điền vào vị trí dấu ★ khi sắp xếp lại câu.</p>
      )}

      <div className="options-grid" role="group" aria-label={`Các lựa chọn cho câu ${question.number}`}>
        {question.options.map((opt, index) => {
          const optNum = index + 1;
          const isThisSelected = selectedOption === optNum;
          const isThisCorrect = optNum === question.correctOption;

          let stateClass = '';
          if (hasAnswered) {
            if (isThisCorrect) {
              stateClass = 'is-correct';
            } else if (isThisSelected) {
              stateClass = 'is-wrong';
            }
          }

          return (
            <button
              key={optNum}
              id={`opt-${question.id}-${optNum}`}
              type="button"
              className={`option-btn ${stateClass}`}
              onClick={() => onSelectOption(question.id, optNum)}
              aria-pressed={isThisSelected}
            >
              <span className="option-index">{optNum}</span>
              <RubyText text={opt} showFurigana={showFurigana} className="option-label" />
              {hasAnswered && isThisCorrect && (
                <CheckCircle2 size={18} className="option-state-icon" />
              )}
              {hasAnswered && isThisSelected && !isThisCorrect && (
                <XCircle size={18} className="option-state-icon" />
              )}
            </button>
          );
        })}
      </div>

      <div className="question-footer">
        <button
          id={`reveal-${question.id}`}
          type="button"
          className={`reveal-btn ${isAnswerOpen ? 'is-open' : ''}`}
          onClick={() => onToggleAnswer(question.id)}
          aria-expanded={isAnswerOpen}
        >
          <Eye size={15} />
          <span>{isAnswerOpen ? 'Ẩn đáp án & giải thích' : 'Hiện đáp án & giải thích'}</span>
          {isAnswerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {transcriptPdfUrl && (
          <a
            href={transcriptPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn"
            style={{ textDecoration: 'none' }}
          >
            <ExternalLink size={14} />
            <span>Mở Script PDF</span>
          </a>
        )}
      </div>

      {isAnswerOpen && (
        <div className="answer-drawer">
          <div className="answer-row">
            <span className="answer-label">Đáp án đúng: Chọn {question.correctOption}</span>
            <div className="answer-sentence">
              <RubyText text={question.fullSentence} showFurigana={showFurigana} />
            </div>
          </div>

          <div className="answer-row">
            <span className="answer-label">Dịch tiếng Việt</span>
            <p className="answer-vi">{question.vietnamese}</p>
          </div>

          <div className="answer-row">
            <span className="answer-label">
              Giải thích
              <span className="grammar-tag">{question.grammarPoint}</span>
            </span>
            <p className="answer-explain">{question.explanation}</p>
          </div>
        </div>
      )}
    </article>
  );
};
