> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](../architecture/HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Báo cáo triển khai G1 — Heritage Dossier

## Kết quả

G1 đã có thể chơi trong GameHub tại máy. Gói [Heritage Dossier](../../games/heritage-dossier/RUN.md) dùng bản sao nguyên vẹn của kernel Game-Anything và luật riêng. Classroom hoạt động độc lập, không cần tài khoản, Quest hay Adventure. Không tích hợp contract v2, không triển khai G2/G3.

## Chạy và chơi

Từ root, chạy

~~~text
node gamehub/serve.mjs
~~~

Mở URL localhost được in ra, tìm **Heritage Dossier**, chọn Play. Chọn **Teacher preview** để thử. Giáo viên kiểm tra nguồn, đáp án và quyền sử dụng trong Teacher desk trước khi xác nhận tại máy để mở Classroom play. Xác nhận này là tự khai của trình duyệt, chưa phải phê duyệt có xác thực.

Mở thẻ, chọn nhận định, nối thẻ đã xem vào ô bằng chứng và nộp. Hồ sơ sai cho phép sửa. Điểm lần đầu được giữ nguyên. Hoàn thành cả bốn hồ sơ để xem báo cáo và sao chép kết quả. Làm lại tạo lượt mới. Lịch sử tại máy có thể khôi phục cùng phiên bản trên cùng origin. Khi trình duyệt không cho lưu, giao diện báo chế độ bộ nhớ.

## Tệp chính

| Đường dẫn | Vai trò |
|---|---|
| [game/content.js](../../games/heritage-dossier/game/content.js) | Bốn hồ sơ H1–H4, đáp án thay thế, gợi ý, thẻ diễn giải và vị trí U6-K01–K06, R01–R08; từ vựng tham khảo V01–V13. |
| [game/rules.js](../../games/heritage-dossier/game/rules.js) | Luật mở thẻ, nối bằng chứng, chấm lần đầu, sửa và báo cáo. |
| [game/main.js](../../games/heritage-dossier/game/main.js) | Giao diện, kiểm duyệt tại máy, nhật ký thao tác, khôi phục và phát hiện xung đột. |
| [game/index.html](../../games/heritage-dossier/game/index.html), [style.css](../../games/heritage-dossier/game/style.css), [archive.svg](../../games/heritage-dossier/game/archive.svg) | Giao diện responsive và minh họa tự tạo. |
| [game/ga-kernel.js](../../games/heritage-dossier/game/ga-kernel.js) | Bản sao SHA-256 trùng kernel tại modes/guided/templates/_shared. |
| [ga.json](../../games/heritage-dossier/ga.json), [requirements.json](../../games/heritage-dossier/requirements.json), [source-notes.md](../../games/heritage-dossier/design/source-notes.md), [store](../../games/heritage-dossier/store/README.md) | Manifest, nguồn tham chiếu và ảnh bìa. |
| [tests](../../games/heritage-dossier/tests/rules.test.mjs) | Test luật và kiểm thử Chrome qua GameHub. |
| gamehub/catalog.config.json | Thêm ID vào danh mục GameHub của nhánh này. |

## Kiểm thử

~~~text
node --test games/heritage-dossier/tests/rules.test.mjs
$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs
node --test gamehub/community-registry.test.mjs gamehub/community-scenes.test.mjs gamehub/published-assets.test.mjs
$tests = Get-ChildItem gamehub -Filter '*.test.mjs' | Select-Object -ExpandProperty FullName; node --test $tests
~~~

- Luật G1 13/13 PASS. Kiểm tra phân loại, thẻ thay thế, thứ tự nối, sửa bài, gửi lặp, điểm, nguồn thiếu và replay.
- Ba bộ kiểm tra GameHub tập trung đạt 4/4 PASS.
- Chrome qua Playwright PASS luồng GameHub, bốn hồ sơ, sửa bài, báo cáo, làm lại, xác nhận và thu hồi tại máy, resume, xung đột hai tab, bố cục và thao tác ở 390×844.
- Bộ GameHub rộng hơn 9 PASS, 10 FAIL. Log ghi nhận thiếu lệnh zip, Windows từ chối tạo symlink với EPERM và Chromium do Playwright quản lý chưa cài. Các lỗi nằm trong nhóm reuse catalog/feedback; chưa xác minh toàn bộ môi trường Linux/macOS.
- Ban đầu GameHub thiếu es-module-lexer. Đã chạy `npm ci --no-audit --no-fund` theo lockfile hiện có. npm cảnh báo install script của esbuild chưa được cho phép. Không đổi dependency hoặc lockfile.
- Lần thử browser đầu gặp lỗi thao tác khi trang iframe chưa ổn định. Đã điều chỉnh thời điểm dựng màn hình và chờ tải mạng hoàn tất trong test. Lần chạy cuối đạt.

Ảnh thực tế [desktop](../../games/heritage-dossier/evidence/desktop.png) và [mobile](../../games/heritage-dossier/evidence/mobile.png) được chụp từ game đang chạy.

## Checklist giáo viên

- [ ] Đối chiếu từng thẻ với bản đồ Unit 6 và SGK được phép sử dụng, kiểm tra trang in, trang PDF và đoạn.
- [ ] Kiểm tra H1 phân biệt hai giá trị, H2 chỉ kết luận theo hồ sơ và chấp nhận K05 hoặc K06.
- [ ] Kiểm tra H3 chấp nhận mọi thẻ A phù hợp và R04/R05 cho nhóm học sinh, H4 chấp nhận R07/R08.
- [ ] Kiểm tra tiếng Anh, từ vựng, phản hồi, quyền sử dụng và cách lưu tại máy.
- [ ] Xác nhận đúng revision tại Teacher desk sau khi hoàn thành các mục trên.

## Giới hạn

Nguồn là diễn giải từ knowledge map đã rà soát lần đầu. Chưa có xác nhận trực tiếp của giáo viên đối với SGK. Không đóng gói PDF, ảnh SGK hay đáp án Listening. K02/K04 và từ vựng là tham khảo, chưa được chấm riêng. Tình huống, tiêu chí chấm và phản hồi là nội dung thiết kế.

Đường tích hợp được kiểm chứng qua GameHub và kernel API v1. G1 chưa khai báo môi trường RL hoặc hoàn tất quy trình `ga verify` đầy đủ cho game upstream.

Điểm và lịch sử do client tự khai. Không xác minh mastery, danh tính hoặc quyền giáo viên. localStorage có thể bị xóa hoặc sửa. Hai tab cạnh tranh có thể tạo nhánh lịch sử cần xử lý thủ công, các bản ghi được giữ riêng. Khi sửa luật, tăng version trong rules.js; khi sửa nội dung, tăng revision. Xác nhận cũ không áp dụng cho fingerprint mới. Chưa có xuất bản có xác thực hoặc đồng bộ đa thiết bị.
