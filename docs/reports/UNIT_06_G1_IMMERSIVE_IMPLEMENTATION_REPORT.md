> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](../architecture/HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Unit 6 G1 — Heritage Dossier: nâng cấp trải nghiệm điều tra

## Kết quả

G1 vẫn là hoạt động Classroom độc lập trong GameHub. Bản nâng cấp thêm cảnh
minh họa theo từng hồ sơ, điểm khám phá, thẻ chứng cứ, bảng nối bằng chứng,
hướng dẫn thực hành và màn hình hoàn tất. Người chơi có thể kéo thả thẻ đã mở
trên desktop hoặc dùng nút nối trên mọi thiết bị. Nút trợ giúp mở lại bài tập
ngắn. Giáo viên có thể xem trước cả bốn hồ sơ và logic chấm trong Teacher desk.

| Hồ sơ | Hoạt động | Nguồn và giới hạn |
|---|---|---|
| H1 | Quan sát cảnh giả định, phân loại giá trị và nối quy tắc | K01, K03, K05, K06 |
| H2 | Xem cảnh hát dân gian, giới hạn kết luận theo hồ sơ | K01, K03, K05, K06 |
| H3 | So sánh hoạt động trực tuyến và nhóm học sinh, nối hai thẻ theo vai trò | R01–R07 |
| H4 | Chọn đề xuất thực hành nghệ thuật và nối bằng chứng | R01, R04, R07, R08 |

Nội dung, đáp án thay thế và luật chấm giữ nguyên. K02/K04 và V01–V13 vẫn
được tra cứu trong chỉ mục, chưa chấm riêng. Cảnh, biểu tượng và bài thực hành
là minh họa thiết kế. Không có ảnh SGK, audio hay nội dung Listening mới.
Việc đối chiếu trực tiếp với SGK vẫn chờ giáo viên.

Điểm lần nộp đầu tiên giữ nguyên sau khi sửa. Tiến độ hoàn thành dựa trên
nhận định đã được sửa đúng. Kết quả vẫn là dữ liệu tự khai từ client, chưa
được xác minh và chưa xác lập mức thành thạo. Nhật ký chỉ thêm bản ghi ở
mức ứng dụng, có thể bị sửa hoặc xóa bằng công cụ trình duyệt. Xác nhận
giáo viên chỉ có hiệu lực tại máy và theo fingerprint nội dung.

## Tệp thay đổi

- `games/heritage-dossier/game/index.html`, `main.js`, `style.css` và
  `field-scenes.svg` cung cấp giao diện, cảnh, trợ giúp, kéo thả và xem đáp án.
- `games/heritage-dossier/tests/browser.mjs` mở rộng kiểm thử Chrome.
- `games/heritage-dossier/evidence/` lưu ảnh chụp briefing, desktop và mobile
  từ game đang chạy.
- `games/heritage-dossier/RUN.md`, `TEACHER_GUIDE.md` và
  `design/source-notes.md` ghi cách chạy, kiểm duyệt và nguồn tài sản.
- `PROJECT_STATUS.md`, `ROADMAP.md` ghi trạng thái. Không đổi kernel,
  schema, luật, dữ liệu kiến thức, template, dependency hay GameHub core.

SVG gốc `archive.svg` và `field-scenes.svg` được tạo cho dự án, theo MIT
trong `games/heritage-dossier/LICENSE`. Không dùng ảnh bên ngoài.

## Chạy

Chạy `node gamehub/serve.mjs` từ root, mở URL localhost và chọn Heritage
Dossier. Xem [hướng dẫn chơi](../../games/heritage-dossier/RUN.md) và
[hướng dẫn giáo viên](../../games/heritage-dossier/TEACHER_GUIDE.md).
Ảnh thực tế [briefing](../../games/heritage-dossier/evidence/briefing.png),
[desktop](../../games/heritage-dossier/evidence/desktop.png),
[mobile](../../games/heritage-dossier/evidence/mobile.png).

## Kiểm thử đã chạy trên Windows

| Lệnh | Kết quả |
|---|---|
| `node --test games/heritage-dossier/tests/rules.test.mjs` | 13/13 đạt |
| `$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs` | Đạt, Chrome thật qua GameHub và trang trực tiếp |
| `node --test gamehub/community-registry.test.mjs gamehub/community-scenes.test.mjs gamehub/published-assets.test.mjs` | 4/4 đạt |
| `$tests = Get-ChildItem gamehub -Filter '*.test.mjs' \| Select-Object -ExpandProperty FullName; node --test $tests` | 9/19 đạt, 10 thất bại |

Kiểm thử trình duyệt thực hiện thực hành đúng/sai, gợi ý, điểm khám phá,
kéo thả, bốn hồ sơ, sửa, báo cáo, làm lại, resume, xung đột hai tab,
xác nhận/gỡ xác nhận tại máy, trợ giúp bằng bàn phím, bộ nhớ dự phòng và
thao tác mobile 390×844. Kiểm tra tràn ngang đạt ở kích thước mobile này.
Chưa có thử nghiệm với học sinh thực tế hoặc kiểm tra trình đọc màn hình.

Bộ GameHub rộng có lỗi trong nhóm reuse do thiếu lệnh `zip`, quyền tạo
symlink bị từ chối (`EPERM`) và thiếu Chromium do Playwright quản lý.
Một số lỗi tra cứu archive/metadata theo sau việc tạo archive thất bại.
Không sửa kiểm tra bảo mật hoặc core để vượt lỗi môi trường. Chưa xác minh
toàn bộ bộ test trên Linux/macOS. GameHub bỏ qua hai listing thiếu bằng
chứng/checkout trong lần chạy trình duyệt.

## Checklist giáo viên

- [ ] Đối chiếu diễn giải và vị trí trang với SGK được phép sử dụng.
- [ ] Kiểm tra tiêu chí và các thẻ thay thế H1–H4, đặc biệt hai ô của H3.
- [ ] Kiểm tra cảnh giả định, ngôn ngữ, phản hồi và quyền sử dụng.
- [ ] Kiểm tra cách lưu tại máy trước khi xác nhận cục bộ.

## Giới hạn và triển khai sau

Chưa có xuất bản có xác thực, đồng bộ hoặc xác minh thành tích. Trang tĩnh
cần phục vụ qua HTTPS để dùng Web Crypto ngoài localhost; GameHub hiện dùng
server cục bộ. Việc chọn hosting, chính sách dữ liệu và đường dẫn tài sản
trên hosting cần kiểm thử riêng. Không triển khai công khai trong nhiệm vụ
này. G2, G3 và Adventure chưa bắt đầu.
