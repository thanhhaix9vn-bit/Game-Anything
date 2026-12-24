> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](../architecture/HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Unit 6 G1 — Trải nghiệm người chơi lần đầu

## Đã triển khai

Màn hình đầu phân biệt **Start guided play**, **Classroom play** và
**Teacher desk**. Classroom vẫn yêu cầu xác nhận cục bộ của giáo viên.
Hướng dẫn diễn ra trong H1 thật, theo bảy bước khám phá cảnh, mở thẻ,
đọc nguồn, chọn nhận định, nối chứng cứ, nộp và đọc phản hồi. Điều khiển
tiếp theo được viền nổi bật. Có hướng dẫn tiếng Việt mở theo nhu cầu.
Người chơi có thể dùng chuột, bàn phím hoặc chạm và luôn có nút nối thẻ.

Phản hồi H1 giải thích phần cảnh bị bỏ sót và vì sao thẻ ví dụ chưa đủ cho
ô quy tắc chung. Người chơi được sửa sau phản hồi. Bảng chỉ rõ số thẻ đã mở,
ô còn thiếu và điều kiện nộp. Điểm vẫn tính ở lần nộp đầu tiên.

Trạng thái hướng dẫn gồm đang thực hành, tạm dừng, bỏ qua và hoàn thành.
Chỉ thao tác hoàn tất phản hồi đúng trong luồng hướng dẫn mới đánh dấu hoàn
thành. Đóng trợ giúp không đổi trạng thái. Sau khi bỏ qua vẫn chơi tự do
được. Trạng thái hướng dẫn lưu trong sessionStorage theo ID lượt, tách khỏi
nhật ký hành động. Khi không có trạng thái ở tab khác, hướng dẫn tạm dừng.
Nếu đã nộp ngoài hướng dẫn, không tự ghi nhận hoàn thành hướng dẫn.

Không đổi dữ liệu kiến thức, đáp án, luật chấm, revision nội dung hay nhật ký
cũ. Kết quả vẫn do client tự khai và không xác minh mastery. Không thay đổi
core, schema, dependency hay triển khai Adventure.

## Tệp và ảnh

- `games/heritage-dossier/game/first-guide.js` chứa chuyển trạng thái hướng dẫn.
- `game/main.js`, `index.html`, `style.css` trong gói G1 tích hợp hướng dẫn và giao diện.
- `tests/first-guide.test.mjs` và `tests/browser.mjs` kiểm tra trạng thái và luồng chơi.
- [RUN](../../games/heritage-dossier/RUN.md) và [Teacher guide](../../games/heritage-dossier/TEACHER_GUIDE.md) đã cập nhật.
- Ảnh Chrome đang chạy [màn hình đầu](../../games/heritage-dossier/evidence/first-start.png),
  [khám phá](../../games/heritage-dossier/evidence/guide-scene.png),
  [đọc nguồn](../../games/heritage-dossier/evidence/guide-source.png),
  [phản hồi](../../games/heritage-dossier/evidence/guide-feedback.png) và
  [mobile](../../games/heritage-dossier/evidence/guide-mobile.png).

## Kiểm thử tự động

| Lệnh | Kết quả |
|---|---|
| `node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs` | 16/16 đạt |
| `$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs` | Đạt trên Chrome Windows |

Playwright kiểm tra GameHub, luồng H1 đủ bước, sai nhận định và sai thẻ,
sửa, hoàn thành cả bốn hồ sơ, điểm lần đầu, kéo thả, dừng/bỏ qua, đóng trợ
giúp, mở lại, tải lại, resume, xác nhận/gỡ xác nhận tại máy và xung đột hai
tab. Có thao tác Enter bằng bàn phím và chạm trên viewport 390×844, kiểm tra
không tràn ngang. GameHub bỏ qua hai listing thiếu bằng chứng/checkout trong
môi trường thử nghiệm. Lần chạy đầu gặp locator trùng hoặc thiếu sau khi
đổi giao diện. Đã sửa locator và chạy lại thành công.

## Thử nghiệm người mới độc lập

**Chưa thực hiện với người thật.** Playwright xác nhận khả năng thao tác theo
kịch bản, chưa chứng minh học sinh tự hiểu hoặc tự hoàn thành. Chưa đo thời
gian, nhu cầu trợ giúp hay kiểm tra trình đọc màn hình.

Kịch bản đề xuất cho giáo viên tổ chức

1. Mời một học sinh chưa xem G1, xin phép theo quy định của trường. Không
   hướng dẫn bằng lời và không thao tác hộ. Mở trang đầu với phiên mới.
2. Bắt đầu tính giờ khi giao trang. Quan sát học sinh tìm nút bắt đầu, hiểu
   vai trò và nhiệm vụ, mở thẻ, nối bằng chứng, sửa nếu cần và hoàn thành H1.
3. Ghi thời gian, số lần xin trợ giúp, điểm gây nhầm lẫn và việc hoàn thành.
   Chỉ hỏi sau khi kết thúc xem học sinh hiểu mục tiêu và phản hồi ra sao.
   Không ghi thông tin định danh vào kho mã.
4. Nếu học sinh bị kẹt, ghi điểm dừng trước khi hỗ trợ và kết thúc phép thử.

Phiếu ghi chưa có kết quả

| Quan sát | Kết quả |
|---|---|
| Tự tìm nút bắt đầu và hiểu vai trò | Chưa đo |
| Hiểu nhiệm vụ và mở chứng cứ | Chưa đo |
| Nối chứng cứ và hoàn thành H1 | Chưa đo |
| Thời gian, số lần trợ giúp | Chưa đo |
| Điểm gây nhầm lẫn | Chưa ghi nhận |

## Hạn chế

Đối chiếu trực tiếp với SGK vẫn chờ giáo viên. Trạng thái hướng dẫn là
tiện ích giao diện và có thể mất khi sessionStorage bị chặn hoặc đóng tab.
Xác nhận giáo viên và kết quả vẫn ở mức cục bộ, chưa xác thực. Cần thử với
học sinh thực tế trước khi kết luận đạt tiêu chí tự chơi độc lập.
