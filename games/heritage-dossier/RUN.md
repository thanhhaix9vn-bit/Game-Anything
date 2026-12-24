# Heritage Dossier — tự học

Từ thư mục gốc chạy `node gamehub/serve.mjs`, mở URL localhost được in ra và
chọn Heritage Dossier. Không cần tài khoản hoặc xác nhận giáo viên để chơi.

Chọn **Bắt đầu có hướng dẫn**. H1 chỉ rõ từng thao tác khám phá, mở thẻ,
đọc nguồn, chọn nhận định, nối chứng cứ và nộp. Có thể tạm dừng hoặc bỏ qua
hướng dẫn. **Cách chơi** mở trợ giúp. Dùng **Cần gợi ý** và **Gợi ý tiếp theo**
để xem từng mức. Sửa nhận định theo phản hồi. Điểm tính theo lần nộp đầu.

**Tiếp tục lượt trước** mở lượt chưa hoàn thành gần nhất trên cùng trình duyệt
và origin. Lịch sử tại máy cho phép xem các lượt cũ. Chơi lại tạo lượt mới.
Lượt Classroom cũ chỉ để xem. Trình duyệt có thể xóa hoặc sửa dữ liệu tại máy.
Điểm do client báo cáo, chưa xác minh mức thành thạo.

Nút EN/VI đổi ngôn ngữ giao diện. Nội dung học và đáp án Unit 6 giữ tiếng Anh.
**Góc kiểm duyệt** dành cho giáo viên rà soát nội dung. Xem [hướng dẫn](TEACHER_GUIDE.md).

Kiểm thử từ root

```text
node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs games/heritage-dossier/tests/ui-locale.test.mjs
node games/heritage-dossier/tests/browser.mjs
```

Kiểm thử trình duyệt dùng Playwright và Chrome đã cài. Đặt `G1_SCREENSHOTS=1`
để cập nhật ảnh thực tế trong `evidence/`.
