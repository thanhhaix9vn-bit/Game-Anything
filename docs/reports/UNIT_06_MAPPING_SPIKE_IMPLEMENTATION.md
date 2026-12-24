# Báo cáo triển khai mapping spike Unit 6

## Phạm vi

Nền `20be147442d2dc9677141546ffe20ef4da06555f`, nhánh `docs/ai-learning-game-studio-project-control`. Spike độc lập tại `education/spikes/unit-06/`. Không thay đổi schema, core, runtime, template, dependency hoặc tạo game.

## Kết quả

- `fixture.json` chứa tình huống tổng hợp tự viết. Nguồn và trang trong fixture chỉ là dữ liệu thử, không phải trích dẫn sách.
- `mapping.mjs` cung cấp `mapUnit6`, `recordDigest` và `buildPublicDraft`. Bảng ID trả về cần được bên gọi lưu và truyền lại để giữ ID khi thêm hoặc xóa bản ghi. ID của bản ghi bị loại vẫn được giữ trong bảng.
- Bản nháp giữ liên kết nguồn, trang in, trang PDF, mục, đoạn hoặc bài tập trong provenance. Rule có ID K, sourceId và section theo quy ước. Bản đồ nguồn và trạng thái duyệt được giữ riêng.
- Nội dung nghe chưa có nguồn, dữ kiện cần nguồn ngoài và suy luận thiết kế không thành rule. Bản nháp có thể chờ duyệt. Trạng thái confirmed chỉ xuất hiện khi có xác nhận nguồn và giáo viên khớp digest hiện tại. Sửa nội dung hoặc nguồn làm xác nhận hết hiệu lực.
- Bản chiếu public yêu cầu chọn ID rõ ràng, confirmed và nguồn public dạng URL; loại file riêng tư, sidecar và danh tính người duyệt. Phụ thuộc của rule phải có trong lựa chọn. Hàm không tạo package game.
- Chi tiết hợp đồng và cách chạy nằm trong [README](../../education/spikes/unit-06/README.md). Bộ kiểm tra của spike chỉ kiểm tra các điều kiện được viết trong module. Chưa chạy validator JSON Schema đầy đủ hoặc kiểm tra nguồn thực.

## Kiểm thử

- `node --test education/spikes/unit-06/mapping.test.mjs` — 16 đạt, 0 thất bại trên Node v26.15.0, Windows. Bao gồm tính xác định, ID qua nhiều lần ánh xạ, trang kép, nguồn thiếu, audio, duyệt cũ, private, phụ thuộc và chu trình.
- `node --test harness/cli/test/rule-sources.test.mjs modes/guided/templates/branching-story/template.test.mjs modes/guided/templates/investigation/rules.test.mjs` — 21 đạt, 3 thất bại. Hai nhóm template đạt 20/20, rule-sources đạt 1/4. Xem [báo cáo Windows](WINDOWS_RULE_SOURCES_INVESTIGATION.md).
- `$env:TEMP = (Get-Location).Path; $env:TMP = $env:TEMP; node --test harness/cli/test/rule-sources.test.mjs` — 2 đạt, 2 thất bại do quyền symlink. Chỉ đổi biến môi trường của tiến trình kiểm thử.

## Giới hạn và bước tiếp

Chưa ánh xạ trực tiếp tài liệu sách thật, chưa có trích dẫn nguyên văn được kiểm tra, xác thực người duyệt hay quy trình xuất bản. Nhãn confirmed là kết quả kiểm tra dữ liệu xác nhận do bên gọi cung cấp, không chứng minh phát biểu đúng. Trước khi tích hợp, cần đối chiếu nguồn được phép, kiểm tra ngữ nghĩa và kiểm thử với validator và runtime thực tế. D-007 và D-008 vẫn chờ chủ dự án.
