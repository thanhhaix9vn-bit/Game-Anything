# Heritage Dossier — tự học

Từ thư mục gốc chạy `node gamehub/serve.mjs`, mở URL localhost được in ra và
chọn Heritage Dossier. Không cần tài khoản hoặc xác nhận giáo viên để chơi.

Chọn **Bắt đầu có hướng dẫn**. Coachmark nhỏ bám theo control thật trong H1:
khám phá cảnh, mở thẻ chứng cứ, đọc nguồn, chọn nhận định, nối chứng cứ và nộp.
Nó chỉ chuyển bước sau hành động tương ứng; không khóa các thao tác game khác.
**Gợi ý thêm** mở gợi ý sâu hơn. Khi không có thao tác một lúc, nút này đổi
thành lời mời gợi ý tùy chọn. **Ẩn hướng dẫn** tạm dừng; **Bỏ qua hướng dẫn**
ghi trạng thái bỏ qua, không ghi hoàn tất. Nút **Guidance** mở lại hướng dẫn.
Phản hồi dựa trên nhận định người chơi đã nộp và cho phép sửa khi cần.

Trạng thái hướng dẫn được lưu riêng khỏi attempt log bất biến trong session
storage của tab. Tải lại rồi tiếp tục ở cùng tab sẽ khôi phục bước; không đồng
bộ giữa tab hoặc thiết bị. Không có bản ghi nghĩa là chưa bắt đầu. Các trạng
thái đã lưu gồm đang hướng dẫn, tạm dừng, bỏ qua và hoàn tất.

**Tiếp tục lượt trước** mở lượt chưa hoàn thành gần nhất trên cùng trình duyệt
và origin. Lịch sử tại máy cho phép xem các lượt cũ. Chơi lại tạo lượt mới.
Lượt Classroom cũ chỉ để xem. Trình duyệt có thể xóa hoặc sửa dữ liệu tại máy.
Điểm do client báo cáo, chưa xác minh mức thành thạo.

Nút EN/VI đổi ngôn ngữ giao diện và hướng dẫn. Nội dung học và đáp án Unit 6
giữ tiếng Anh. **Góc kiểm duyệt** dành cho giáo viên rà soát nội dung. Xem
[hướng dẫn](TEACHER_GUIDE.md).

Kiểm thử từ root:

```text
node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs games/heritage-dossier/tests/contextual-guide.test.mjs games/heritage-dossier/tests/ui-locale.test.mjs
node games/heritage-dossier/tests/browser.mjs
```

Kiểm thử trình duyệt dùng Playwright và Chrome đã cài. Đặt `G1_SCREENSHOTS=1`
để cập nhật ảnh thực tế trong `evidence/`.
