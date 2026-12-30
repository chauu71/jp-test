import React from 'react';

interface RubyTextProps {
  text: string;
  showFurigana: boolean;
  className?: string;
}

const UNDERLINE_REGEX = /(<u>[\s\S]*?<\/u>)/g;
const TOKEN_REGEX = /(\[[^|\]]+\|[^\]]+\]|…★…|_{3,}|（\s*）|「[１-５1-5]」)/g;

function renderTokens(segment: string, showFurigana: boolean, keyPrefix: string): React.ReactNode {
  const parts = segment.split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    const key = `${keyPrefix}-${idx}`;

    if (part.startsWith('[') && part.endsWith(']') && part.includes('|')) {
      const inner = part.slice(1, -1);
      const sepIndex = inner.indexOf('|');
      const kanji = inner.slice(0, sepIndex);
      const reading = inner.slice(sepIndex + 1);

      if (!showFurigana) {
        return <React.Fragment key={key}>{kanji}</React.Fragment>;
      }

      return (
        <ruby key={key}>
          {kanji}
          <rp>(</rp>
          <rt>{reading}</rt>
          <rp>)</rp>
        </ruby>
      );
    }

    if (part === '…★…') {
      return (
        <span key={key} className="star-slot" aria-label="vị trí sao">
          ★
        </span>
      );
    }

    if (/^_{3,}$/.test(part) || /^（\s*）$/.test(part)) {
      return <span key={key} className="blank-slot" aria-label="chỗ trống" />;
    }

    if (/^「[１-５1-5]」$/.test(part)) {
      return (
        <span key={key} className="cloze-marker">
          {part}
        </span>
      );
    }

    if (part.includes('\n')) {
      return (
        <React.Fragment key={key}>
          {part.split('\n').map((line, lineIdx, arr) => (
            <React.Fragment key={`${key}-ln-${lineIdx}`}>
              {line}
              {lineIdx < arr.length - 1 && <br />}
            </React.Fragment>
          ))}
        </React.Fragment>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const RubyText: React.FC<RubyTextProps> = ({ text, showFurigana, className = '' }) => {
  const chunks = text.split(UNDERLINE_REGEX);

  return (
    <span className={`jp-text ${showFurigana ? '' : 'no-furigana'} ${className}`.trim()}>
      {chunks.map((chunk, idx) => {
        if (!chunk) return null;
        if (chunk.startsWith('<u>') && chunk.endsWith('</u>')) {
          const inner = chunk.slice(3, -4);
          return (
            <span key={`u-${idx}`} className="underlined-target">
              {renderTokens(inner, showFurigana, `u-${idx}`)}
            </span>
          );
        }
        return (
          <React.Fragment key={`t-${idx}`}>
            {renderTokens(chunk, showFurigana, `t-${idx}`)}
          </React.Fragment>
        );
      })}
    </span>
  );
};
