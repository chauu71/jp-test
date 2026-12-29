import React, { useState } from 'react';
import { BookMarked, ChevronDown, ChevronUp } from 'lucide-react';
import type { VocabItem } from '../../types';
import { RubyText } from './RubyText';

interface VocabGlossaryCardProps {
  items: VocabItem[];
  showFurigana: boolean;
}

export const VocabGlossaryCard: React.FC<VocabGlossaryCardProps> = ({ items, showFurigana }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <section className="vocab-glossary-card" aria-label="Từ vựng trong bài">
      <button
        type="button"
        className="vocab-glossary-toggle"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
      >
        <span className="passage-badge">
          <BookMarked size={16} />
          Từ vựng trong bài ({items.length} từ)
        </span>
        <span className="vocab-toggle-label">
          {isOpen ? 'Thu gọn' : 'Xem từ mới'}
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      {isOpen && (
        <div className="vocab-grid">
          {items.map((item, idx) => (
            <div key={idx} className="vocab-item">
              <div className="vocab-word">
                <RubyText text={item.word} showFurigana={showFurigana} className="vocab-jp" />
              </div>
              <div className="vocab-meaning">{item.meaning}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
