import React from 'react';

interface RubyTextProps {
  text: string;
  showFurigana: boolean;
  className?: string;
}

const TOKEN_REGEX = /(\[[^|\]]+\|[^\]]+\]|…★…|_{3,}|「[１-５1-5]」)/g;

export const RubyText: React.FC<RubyTextProps> = ({ text, showFurigana, className = '' }) => {
  const parts = text.split(TOKEN_REGEX);

  return (
    <span className={`jp-text ${showFurigana ? '' : 'no-furigana'} ${className}`.trim()}>
      {parts.map((part, idx) => {
        if (!part) return null;

        // [Kanji|furigana]
        if (part.startsWith('[') && part.endsWith(']') && part.includes('|')) {
          const inner = part.slice(1, -1);
          const sepIndex = inner.indexOf('|');
          const kanji = inner.slice(0, sepIndex);
          const reading = inner.slice(sepIndex + 1);

          if (!showFurigana) {
            return <React.Fragment key={idx}>{kanji}</React.Fragment>;
          }

          return (
            <ruby key={idx}>
              {kanji}
              <rp>(</rp>
              <rt>{reading}</rt>
              <rp>)</rp>
            </ruby>
          );
        }

        // Star ordering slot …★…
        if (part === '…★…') {
          return (
            <span key={idx} className="star-slot" aria-label="vị trí sao">
              ★
            </span>
          );
        }

        // Fill-in blank _______
        if (/^_{3,}$/.test(part)) {
          return <span key={idx} className="blank-slot" aria-label="chỗ trống" />;
        }

        // Cloze blank marker 「１」..「５」
        if (/^「[１-５1-5]」$/.test(part)) {
          return (
            <span key={idx} className="cloze-marker">
              {part}
            </span>
          );
        }

        // Handle explicit newlines if any
        if (part.includes('\n')) {
          return (
            <React.Fragment key={idx}>
              {part.split('\n').map((line, lineIdx, arr) => (
                <React.Fragment key={lineIdx}>
                  {line}
                  {lineIdx < arr.length - 1 && <br />}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
