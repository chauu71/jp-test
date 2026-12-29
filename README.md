# JLPT N5 Ngữ Pháp — 26 Bài Luyện Tập

Ứng dụng web luyện tập trọn bộ **26 bài ngữ pháp JLPT N5** (260 câu hỏi), được thiết kế tối ưu cho máy tính bảng và máy tính.

## Tính năng
- **Kanji + Furigana trên đầu:** Toàn bộ câu hỏi, 4 lựa chọn và câu hoàn chỉnh đều có Furigana, kèm nút **Bật / Tắt Furigana** ngay trên thanh công cụ.
- **Chấm đáp án ngay lập tức:** Chọn đáp án để xem đúng/sai ngay.
- **Đáp án, dịch tiếng Việt & giải thích ngữ pháp ngắn gọn:** Nút **Hiện đáp án & giải thích** ngay dưới mỗi câu (kèm nút Hiện/Ẩn tất cả đáp án trong bài).
- **Ôn câu làm sai & Đánh dấu:** Tự động lưu tiến độ, điểm số và danh sách câu làm sai / câu đã đánh dấu trong trình duyệt (`localStorage`).
- **Đầy đủ các dạng bài JLPT N5:** Điền từ vào chỗ trống, sắp xếp câu `★`, và đọc hiểu điền từ đoạn văn (kèm dịch đoạn văn).

## Chạy trên máy (Local)
```bash
npm install
npm run dev
```

## Xuất bản miễn phí trên GitHub Pages
Dự án đã có sẵn workflow tại `.github/workflows/deploy.yml`.
Trên GitHub (`Settings` → `Pages` → `Build and deployment` → `Source`), chỉ cần chọn **GitHub Actions** là mỗi lần push lên nhánh `main`, trang web sẽ tự động cập nhật tại:
`https://chauu71.github.io/jp-test/`
