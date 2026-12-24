# Hướng dẫn kiểm duyệt — Heritage Dossier

1. Mở game theo [RUN.md](RUN.md). Học sinh có thể tự bắt đầu.
2. Mở **Góc kiểm duyệt**, xem logic bốn hồ sơ và **Tra cứu nguồn**.
3. Đối chiếu diễn giải, trang in/PDF, đáp án thay thế và quyền sử dụng với
   học liệu được phép. Kiểm tra tiếng Anh và phản hồi tiếng Việt.
4. Nếu cần, ghi xác nhận cục bộ sau khi hoàn tất checklist. Xác nhận chỉ là
   tự khai trong trình duyệt. Có thể gỡ xác nhận mà không chặn người học.

Việc đối chiếu trực tiếp với SGK còn chờ giáo viên. Hệ thống chưa xác thực
danh tính, chưa xuất bản có kiểm soát và chưa xác minh thành tích.

## Hướng dẫn người học

H1 dùng coachmark theo ngữ cảnh neo vào control đang cần thao tác. Các bước
được khai báo riêng trong `game/first-guide.js`; `game/contextual-guide.js`
chỉ chịu trách nhiệm hiển thị, định vị trong viewport, focus, gợi ý thêm và
tạm dừng/bỏ qua. Hướng dẫn chuyển bước sau thao tác game tương ứng; việc đóng
coachmark không hoàn tất bước. Người học vẫn có thể thao tác game tự do.

Coachmark và nội dung hướng dẫn có thể cấu hình theo ngôn ngữ độc lập với nội
dung bài học. G1 hiện dùng hướng dẫn tiếng Việt hoặc tiếng Anh, còn evidence,
scenario và đáp án học tập vẫn là tiếng Anh. Trạng thái hướng dẫn riêng trong
session storage, không tham gia điểm hoặc attempt event log. Xem ảnh browser
thật tại `evidence/guide-scene.png`, `evidence/guide-feedback.png` và
`evidence/guide-mobile.png`.
