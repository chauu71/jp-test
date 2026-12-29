import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { ReadingPassage } from '../../types';
import { RubyText } from './RubyText';

interface ClozePassageCardProps {
  passage: ReadingPassage;
  showFurigana: boolean;
}

export const ClozePassageCard: React.FC<ClozePassageCardProps> = ({ passage, showFurigana }) => {
  const [showTranslation, setShowTranslation] = useState(false);

  const rangeLabel =
    passage.title ??
    `Đoạn văn cho Câu ${passage.questionNumbers[0]} – Câu ${
      passage.questionNumbers[passage.questionNumbers.length - 1]
    }`;

  return (
    <section className="passage-card" aria-label={rangeLabel}>
      <div className="passage-header">
        <span className="passage-badge">
          <BookOpen size={16} />
          {rangeLabel}
        </span>
        {passage.vietnamese.length > 0 && (
          <button
            type="button"
            className="action-btn"
            onClick={() => setShowTranslation((prev) => !prev)}
          >
            {showTranslation ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {showTranslation ? 'Ẩn dịch đoạn văn' : 'Hiện dịch đoạn văn'}
          </button>
        )}
      </div>

      {passage.instruction && <p className="passage-instruction">{passage.instruction}</p>}

      <div className="passage-body">
        {passage.paragraphs.map((para, idx) => (
          <p key={idx}>
            <RubyText text={para} showFurigana={showFurigana} />
          </p>
        ))}

        {passage.imageUrls && passage.imageUrls.length > 0 && (
          <div className="passage-images">
            {passage.imageUrls.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={`${rangeLabel} — hình ${idx + 1}`}
                className="passage-image"
                referrerPolicy="no-referrer"
                loading="lazy"
              />
            ))}
          </div>
        )}
      </div>

      {showTranslation && passage.vietnamese.length > 0 && (
        <div className="passage-translation">
          {passage.vietnamese.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      )}
    </section>
  );
};
