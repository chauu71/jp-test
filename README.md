# JLPT N5 Practice — Luyện Ngữ Pháp, Nghe, Đọc & Từ Vựng

Ứng dụng web luyện thi JLPT N5 đa kỹ năng tối ưu cho máy tính bảng và máy tính, sử dụng tông màu xanh dương dịu mắt và kiến trúc module dễ mở rộng.

## Kiến trúc thư mục mở rộng
```text
src/
├── types/                  # Định nghĩa kiểu dữ liệu (skills, content, progress)
├── data/
│   ├── registry.ts         # Đăng ký kỹ năng & nạp danh sách bài học tập trung
│   └── grammar/            # 26 bài Ngữ pháp N5 (batch1.json .. batch5.json)
├── features/
│   ├── layout/             # Sidebar (bộ chuyển 4 kỹ năng) & Topbar
│   ├── practice/           # LessonView, ReviewView, SkillPlaceholder
│   └── shared/             # RubyText, QuestionCard, ClozePassageCard, AudioPlayerCard
└── utils/storage.ts        # Lưu tiến độ đa kỹ năng trong localStorage
```

## Cách thêm kỹ năng / bài học mới (Nghe, Đọc, Từ vựng)
1. Tạo thư mục dữ liệu (ví dụ `src/data/listening/` hoặc `src/data/reading/`) theo chuẩn `Lesson` trong `src/types/content.ts`.
   - Bài **Nghe hiểu**: gắn trường `audio` (`src`, `transcript`, `vietnameseTranscript`) ở cấp bài hoặc từng câu — `AudioPlayerCard` (chỉnh tốc độ `0.75x/1x/1.25x`, tua ±5s, ẩn/hiện script có Furigana & dịch tiếng Việt) sẽ tự hiển thị.
   - Bài **Đọc hiểu**: gắn trường `passage` (`paragraphs`, `vietnamese`) — `ClozePassageCard` tự hiển thị.
2. Nạp danh sách bài vào `LESSONS_BY_SKILL` trong `src/data/registry.ts`.

## Chạy trên máy (Local)
```bash
npm install
npm run dev
```
