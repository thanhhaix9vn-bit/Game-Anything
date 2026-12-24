# Báo cáo điều chỉnh định hướng sản phẩm

## Kết quả

D-012 chốt Home Learning làm chế độ học duy nhất, sản phẩm đa môn và việc tách ngôn ngữ giao diện, học liệu, phản hồi. D-010 và D-011 P3 được giữ làm lịch sử và được D-012 thay thế. D-011 P1/P2, truy xuất nguồn, kiểm duyệt nội dung và trạng thái D-007–D-009 được giữ nguyên.

## Audit

| Khu vực | Tình trạng trước | Việc đã làm |
|---|---|---|
| Định hướng và quyết định | D-010 và D-011 P3 mô tả Classroom và Adventure song hành. | Thêm D-012, cập nhật hướng dẫn agent và tầm nhìn sản phẩm. Tài liệu thiết kế cũ được chú thích lịch sử, phần nội dung được giữ lại. |
| Hợp đồng và schema | Hợp đồng dữ liệu và JSON Schema thử nghiệm có enum classroom và ví dụ về chế độ này. | Ghi chú chúng là hiện vật lịch sử. Chưa xóa schema hoặc fixture. Chuyển đổi hợp đồng sản xuất cần đặc tả riêng. |
| G1 | Classroom play bị khóa bởi tự xác nhận cục bộ. Giao diện và hướng dẫn phần lớn tiếng Anh. | Gỡ Classroom play và điều kiện khóa. Học sinh tự bắt đầu. Giữ góc kiểm duyệt và lịch sử review. Thêm giao diện vi/en, nội dung Unit 6 tiếng Anh. |
| Lịch sử G1 | Attempts là bản ghi append-only tại máy, phát lại theo revision và fingerprint. | Lượt mới dùng mode home. Lượt Classroom cũ còn nguyên nhưng chỉ đọc. Lượt preview cũ có thể tiếp tục nếu cùng phiên bản. |
| Môn học và campaign | Báo cáo Learning Campaign tập trung vào Unit 6. | Thêm tầm nhìn và mô hình Home Learning đa môn. Chưa có game môn thứ hai hoặc engine tự chọn mechanic. |

## Thay đổi mã G1

- ui-locale.js cung cấp nhãn giao diện vi/en. Đổi ngôn ngữ giao diện không dịch văn bản nguồn, câu hỏi hoặc đáp án.
- Metadata khai báo vi/en.
- Hướng dẫn H1 và gợi ý dùng tiếng Việt. Feedback có cấu hình ngôn ngữ riêng, hiện theo UI locale.
- Gỡ Classroom play và cổng teacher confirmation. Giữ Teacher Desk và local content review, nhưng review không chặn việc học.
- Màn hình đầu đề nghị tiếp tục lượt home chưa kết thúc trên cùng revision. Chơi lại tạo attempt mới.
- Giữ nguyên kiến thức, source IDs, luật chấm và kernel.

## Kiểm thử đã chạy

| Lệnh | Kết quả |
|---|---|
| node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs games/heritage-dossier/tests/ui-locale.test.mjs | 19/19 PASS |
| $env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs | PASS: GameHub, H1 sai và sửa, bốn hồ sơ, review không khóa học, resume/reload, xung đột tab, bản ghi Classroom cũ chỉ đọc và còn nguyên, desktop và mobile |
| git diff --check | PASS |

GameHub bỏ qua hai listing cộng đồng vì thiếu evidence hoặc checkout. Không có thử nghiệm với học sinh thật. Playwright kiểm tra kịch bản tự động, không chứng minh mức dễ hiểu ngoài kịch bản.

Toàn bộ GameHub test: 9/19 PASS, 10 FAIL. Các test archive phụ thuộc lệnh zip không có trên Windows; lỗi tra cứu metadata theo sau listing archive không được tạo. Hai test tạo symlink thất bại với EPERM của môi trường. Một test browser cần Chromium do Playwright quản lý chưa cài. Không thay đổi kiểm tra bảo mật hoặc core để che các lỗi này.

Ảnh Chrome thực tế: [trang bắt đầu](../../games/heritage-dossier/evidence/first-start.png), [H1 tiếng Việt](../../games/heritage-dossier/evidence/home-guide-vi.png), [hướng dẫn trong cảnh](../../games/heritage-dossier/evidence/guide-scene.png), [đọc nguồn](../../games/heritage-dossier/evidence/guide-source.png), [phản hồi đúng](../../games/heritage-dossier/evidence/guide-feedback.png), [phản hồi sai](../../games/heritage-dossier/evidence/error-feedback.png), [mobile](../../games/heritage-dossier/evidence/guide-mobile.png).

## Thành phần Classroom đã loại bỏ

- Nút Classroom play và nhãn chế độ Classroom.
- Điều kiện teacher confirmation trước khi học sinh bắt đầu.
- Điều kiện confirmation trong restore và action.
- Resume legacy Classroom attempt.
- Footer mô tả Classroom activity.

Nhận diện mode classroom còn lại chỉ để bảo toàn và xem records lịch sử. Tham chiếu trong schema, fixture, spike, D-010, D-011 và báo cáo được giữ làm lịch sử, không phải đặc tả sản phẩm mới.

## Giới hạn

- Teacher Desk lưu self-attestation cục bộ, chưa xác thực giáo viên và không kiểm soát lượt chơi. Publication sản phẩm chưa được xây dựng.
- Dữ liệu trình duyệt có thể bị xóa hoặc sửa. Resume chưa đồng bộ qua thiết bị.
- Chưa có game môn thứ hai để chứng minh tái sử dụng gameplay.
- Contract v1/v2 cần migration có phiên bản trước tích hợp mới.
- D-007 Open, D-008 Proposed, D-009 Deferred. Chưa public deploy.
- Thử nghiệm học sinh và đối chiếu trực tiếp SGK chưa thực hiện.
