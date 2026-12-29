import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { SKILL_MAP } from '../../data/registry';
import type { SkillId } from '../../types';
import { SkillIcon } from '../shared/SkillIcon';

interface SkillPlaceholderProps {
  skill: SkillId;
  onBackToGrammar: () => void;
}

const READY_CAPABILITIES: Record<SkillId, string[]> = {
  grammar: [],
  listening: [
    'Trình phát Audio tích hợp nút tua ±5 giây và chỉnh tốc độ 0.75x / 1x / 1.25x',
    'Kèm hình minh họa, bảng từ mới tiếng Việt và đường dẫn Script PDF',
    'Chấm đáp án ngay lập tức và tự động lưu câu nghe sai vào mục Ôn tập',
  ],
  reading: [
    'Khung hiển thị đoạn văn rõ ràng kèm Furigana bật/tắt linh hoạt',
    'Nút Hiện / Ẩn bản dịch tiếng Việt đối chiếu theo từng đoạn văn',
    'Giải thích ngắn gọn dẫn chứng chọn đáp án dưới mỗi câu hỏi',
  ],
  vocabulary: [
    'Hiển thị Kanji kèm Furigana bật/tắt linh hoạt',
    'Chấm điểm ngay lập tức, dịch câu ví dụ và giải thích ngắn gọn',
    'Gắn cờ đánh dấu từ vựng hay quên để ôn riêng',
  ],
  kanji: [
    'Ẩn Furigana trên từ gạch chân đang kiểm tra để tự luyện đọc',
    'Hiện đầy đủ Furigana, âm Hán-Việt và mẹo nhớ nhanh khi mở đáp án',
    'Tự động lưu chữ Hán hay nhầm vào mục Ôn tập',
  ],
};

export const SkillPlaceholder: React.FC<SkillPlaceholderProps> = ({
  skill,
  onBackToGrammar,
}) => {
  const meta = SKILL_MAP[skill];
  const capabilities = READY_CAPABILITIES[skill];

  return (
    <section className="skill-empty-card" aria-label={`Kỹ năng ${meta.label}`}>
      <div className="skill-empty-icon">
        <SkillIcon skill={skill} size={28} />
      </div>

      <h2>
        {meta.label} {meta.level} ({meta.japaneseLabel}) — Sẵn sàng thêm bài
      </h2>
      <p>{meta.description}</p>

      {capabilities.length > 0 && (
        <div className="skill-ready-features">
          {capabilities.map((item, idx) => (
            <div key={idx} className="skill-ready-item">
              <CheckCircle2 size={16} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}

      <button type="button" className="pager-btn is-next" onClick={onBackToGrammar}>
        <ArrowLeft size={16} />
        <span>Quay lại 26 bài Ngữ pháp</span>
      </button>
    </section>
  );
};
