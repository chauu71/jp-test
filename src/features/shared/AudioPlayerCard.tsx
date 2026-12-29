import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Headphones, RotateCcw, RotateCw } from 'lucide-react';
import type { AudioTrack } from '../../types';
import { RubyText } from './RubyText';

interface AudioPlayerCardProps {
  audio: AudioTrack;
  showFurigana: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25] as const;

export const AudioPlayerCard: React.FC<AudioPlayerCardProps> = ({ audio, showFurigana }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [showScript, setShowScript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const handleSkip = (deltaSeconds: number) => {
    if (!audioRef.current) return;
    const nextTime = Math.max(0, audioRef.current.currentTime + deltaSeconds);
    audioRef.current.currentTime = Number.isFinite(audioRef.current.duration)
      ? Math.min(audioRef.current.duration, nextTime)
      : nextTime;
  };

  return (
    <section className="audio-card" aria-label={audio.title ?? 'Phần nghe'}>
      <div className="audio-card-top">
        <span className="audio-title">
          <Headphones size={17} />
          {audio.title ?? 'File nghe'}
        </span>

        <div className="audio-speed-group" role="group" aria-label="Tốc độ phát">
          {SPEED_OPTIONS.map((rate) => (
            <button
              key={rate}
              type="button"
              className={`speed-btn ${speed === rate ? 'is-active' : ''}`}
              onClick={() => handleSpeedChange(rate)}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>

      <div className="audio-controls-row">
        <button
          type="button"
          className="audio-skip-btn"
          onClick={() => handleSkip(-5)}
          title="Lùi 5 giây"
          aria-label="Lùi 5 giây"
        >
          <RotateCcw size={15} />
        </button>

        <audio ref={audioRef} className="audio-native" controls preload="metadata" src={audio.src} />

        <button
          type="button"
          className="audio-skip-btn"
          onClick={() => handleSkip(5)}
          title="Tua tới 5 giây"
          aria-label="Tua tới 5 giây"
        >
          <RotateCw size={15} />
        </button>
      </div>

      {(audio.transcript.length > 0 || audio.vietnameseTranscript.length > 0) && (
        <div className="audio-script-actions">
          {audio.transcript.length > 0 && (
            <button
              type="button"
              className="action-btn is-primary"
              onClick={() => setShowScript((prev) => !prev)}
            >
              {showScript ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showScript ? 'Ẩn Script tiếng Nhật' : 'Hiện Script tiếng Nhật'}
            </button>
          )}

          {audio.vietnameseTranscript.length > 0 && (
            <button
              type="button"
              className="action-btn"
              onClick={() => setShowTranslation((prev) => !prev)}
            >
              {showTranslation ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showTranslation ? 'Ẩn dịch hội thoại' : 'Hiện dịch hội thoại'}
            </button>
          )}
        </div>
      )}

      {showScript && audio.transcript.length > 0 && (
        <div className="passage-body" style={{ marginTop: 12 }}>
          {audio.transcript.map((line, idx) => (
            <p key={idx}>
              <RubyText text={line} showFurigana={showFurigana} />
            </p>
          ))}
        </div>
      )}

      {showTranslation && audio.vietnameseTranscript.length > 0 && (
        <div className="passage-translation">
          {audio.vietnameseTranscript.map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
      )}
    </section>
  );
};
