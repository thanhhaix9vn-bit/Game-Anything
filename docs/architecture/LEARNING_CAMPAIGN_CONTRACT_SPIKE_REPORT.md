> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Báo cáo Learning Campaign Contract Spike

## Kết luận

Hợp đồng hiện tại đủ để thử nghiệm quan hệ nội dung, hoạt động độc lập, lịch sử lượt chơi và việc ghim revision. Spike chạy được với Node trong bộ nhớ. Chưa đủ để triển khai sản phẩm vì hợp đồng chưa biểu diễn đầy đủ trạng thái hành trình và chính sách lưu, quyền và xác minh kết quả thực tế.

D-010 giữ Confirmed, D-007 Open, D-008 Proposed, D-009 Deferred. Không thay đổi schema chính thức, core, runtime, template hoặc nội dung G1–G3.

## Phạm vi đã kiểm chứng

Thư mục [spike](../../experiments/learning-campaign-contract-spike/README.md) chứa bộ kiểm tra, fixture và adapter. Chạy từ root bằng `node --test experiments/learning-campaign-contract-spike/contract.test.mjs`.

| Thành phần | Bằng chứng và giới hạn |
|---|---|
| Schema | `schema-subset.mjs` kiểm tra các keyword của schema v1 và từ chối keyword chưa hỗ trợ. PowerShell Test-Json đối chiếu độc lập fixture gốc và ba biến thể Unit 6. Bộ Node chưa phải validator JSON Schema tổng quát. |
| Hợp đồng | `contract.mjs` kiểm tra ref theo loại, revision, cha con, binding, hash review, manifest, trạng thái duyệt, attempt và chu trình prerequisite. Duyệt đồ thị có giới hạn 10.000 trạng thái và giả định có thể hoàn thành mỗi quest. |
| Unit 6 | `fixtures.mjs` dùng ID và vị trí từ knowledge map cho G1–G3. Mục tiêu, review, package digest và người học là dữ liệu thử. Không xác minh SGK gốc hoặc tạo game. G1 được tham chiếu tại hai quest và trong Classroom. |
| Adapter | `runtime-adapter.mjs` nạp [kernel thật](../../modes/guided/templates/_shared/ga-kernel.js#L6) qua Node VM. Luật, tag và gói chạy là test double. API kernel cung cấp state, actions, step, reset, status, snapshot, restore, tags và phase. Chưa chạy trang browser, iframe hay package G1–G3. |
| Tiến độ | `memory-campaign.mjs` giữ publication, phiên theo danh tính giả lập, attempt bất biến, lựa chọn, checkpoint và bản chấm riêng. Retry cùng receipt trả kết quả cũ, payload khác hoặc revision cũ bị từ chối. Không có lưu trữ bền vững hoặc xác thực. |

## Ranh giới adapter

1. Campaign kiểm tra publication và cấp activity revision, package digest, attempt ID và seed. Runtime nhận seed và luật thử đã khởi tạo riêng. Nguồn và lịch sử không được ghi vào kernel.
2. Adapter đọc tag trước mỗi bước hợp lệ. Với rubric thử, tag khớp binding chỉ tạo evidence ở trạng thái pending. Điểm thử không tự xác nhận mastery. Bản chấm của giáo viên được lưu riêng và có thể thay thế bằng bản ghi mới.
3. Khi kết thúc, adapter trả receipt gồm attempt ID, activity ref, digest, status, điểm và evidence. Campaign kiểm tra binding rồi ghi attempt và tăng revision tiến độ. Runtime không thể sửa lịch sử qua API của kho thử.
4. Checkpoint ghim attempt, activity, digest, seed và phiên bản snapshot. Adapter khôi phục bằng API kernel sau khi kiểm tra checksum và định danh. Checksum chỉ phát hiện thay đổi vô ý, không chống giả mạo.
5. Classroom mở activity bất kỳ trong publication, không có arc hay quest. Adventure giữ cursor và ending trong trạng thái riêng, kiểm tra điều kiện trước khi chuyển nhánh. Kết quả Classroom không mở khóa Adventure.

## Kết quả kiểm thử

| Mã | Tình huống | Kết quả | Bằng chứng |
|---|---|---|---|
| T01 | Fixture hợp đồng và Unit 6 | PASS | `contract.test.mjs` T01 |
| T02 | Sai schema version, revision, mode, trường lạ | PASS | T02 |
| T03 | Nguồn thiếu, ID trùng, cha và binding sai | PASS | T03 |
| T04 | Vòng prerequisite, quest không tới được | PASS | T04 |
| T05 | Hash sai, thiếu duyệt, sửa cùng revision | PASS | T05 |
| T06 | Bản nháp không có publication học sinh | PASS | T06 |
| T07 | G1 dùng chung cho Classroom và Adventure | PASS | T07 |
| T08 | Ba lượt cũ giữ r1 sau khi có r2 | PASS | T08 |
| T09 | G1–G3 độc lập khi không có StoryArc | PASS | T09 |
| T10 | G1 tái sử dụng ở quest khác, nhánh ôn tập | PASS | T10 |
| T11 | Quest khóa không chặn Classroom | PASS | T11 |
| T12 | Hai người học và quyền đọc theo phiên giả lập | PASS | T12 |
| T13 | Điểm cao không thành mastery | PASS | T13 |
| T14 | Gửi trùng, payload khác, revision cũ | PASS | T14 |
| T15 | API kernel, reset, step, snapshot, tags, phase | PASS | T15 |
| T16 | Khôi phục đúng build, từ chối snapshot sai | PASS | T16 |
| T17 | Tách runtime state, từ chối evidence sai | PASS | T17 |
| T18 | Nhánh trực tiếp tới G3 | PASS | T18 |
| T19 | Chấm và sửa chấm không sửa attempt | PASS | T19 |
| T20 | Phiên cũ tiếp tục trên publication cũ | PASS | T20 |
| T21 | Bằng chứng chưa xác minh, review mâu thuẫn | PASS | T21 |
| B01 | Browser, iframe và game G1–G3 thực | BLOCKED | Chưa có package giáo dục thực và nằm ngoài phạm vi spike |
| B02 | Lưu bền, đa thiết bị, xác thực và bảo mật | BLOCKED | Chưa chọn hạ tầng hoặc triển khai các dịch vụ này |
| B03 | Đối chiếu SGK gốc và duyệt thật | BLOCKED | Fixture chỉ dùng map đã rà soát lần đầu và review giả lập |

Kết quả Node 21 PASS, 0 FAIL. Ba mục BLOCKED chưa được thực thi vì nằm ngoài phạm vi spike, không tính là test Node đạt. PowerShell 7 Test-Json trả True cho fixture gốc và ba biến thể Unit 6, False cho ba mẫu sai version, revision và run ID. Node v26.15.0, PowerShell 7.7.0 trên Windows. `git diff --check` kiểm tra thay đổi được theo dõi.

## Điểm nghẽn và đề xuất

- **Trạng thái hành trình.** Schema v1 có completedQuestRefs và flags, nhưng thiếu arcRef, currentQuestRef, ending, danh tính chủ phiên và lịch sử lựa chọn. Spike phải giữ cursor, owner và event riêng trong bộ nhớ. Đề xuất đặc tả bản ghi run và event bất biến ghim publication, quest và revision, cùng quy tắc chuyển trạng thái. Không coi schema hiện tại đã đủ cho khôi phục qua nhiều thiết bị.
- **Nguồn và duyệt.** ID và hash chứng minh liên kết, chưa xác minh nghĩa, quyền nguồn hoặc danh tính giáo viên. Spike yêu cầu ít nhất map_reviewed cho textbook evidence và từ chối review mâu thuẫn. Mức xác minh được phép phát hành cần chủ dự án và giáo viên chốt. Cần xác định cách thu hồi và chọn review mới nhất khi có nhiều quyết định.
- **Phiên bản và lịch sử.** Registry từ chối thay nội dung cùng ref. Bản mới tạo publication mới, phiên cũ giữ bản cũ. Quy tắc digest artifact thật, lưu lịch sử, thu hồi và chuyển phiên cần đặc tả. Spike lưu trong RAM nên mất khi dừng tiến trình.
- **Kết quả học tập.** Runtime trả tag và state theo game. Tag không chứng minh mastery. Cần rubric đã duyệt và adapter riêng cho từng game, cùng quy tắc lưu kết quả chấm tay. Spike chỉ chấp nhận evidence pending từ adapter, không xác minh chống gian lận.
- **Tích hợp.** Kernel không có kênh campaign hoặc giao thức iframe cho kết quả. Cần kiểm tra API trên package cụ thể, origin/source, phiên, quyền và giới hạn payload trước khi tích hợp. Không sửa core để giải quyết trong nhiệm vụ này.
- **Hợp đồng và kiểm thử.** Nên bổ sung kiểm tra trạng thái run, quan hệ review theo thời gian, kết quả chấm và ràng buộc nhất quán giữa objective với knowledge. Giữ schema v1 hiện tại cho đến khi có đề xuất phiên bản và bộ test tương thích. Bộ kiểm tra keyword Node cần được đối chiếu với validator đầy đủ khi schema mở rộng.

## Quyết định và bước tiếp theo

Chủ dự án cần xem xét hợp đồng run/event, mức xác minh nguồn, quy tắc duyệt và thu hồi, cách lưu và bảo vệ checkpoint, cùng ranh giới adapter trên package thật. D-007, D-008 và D-009 vẫn giữ nguyên trạng thái. Đề xuất bước tiếp theo là phản biện các bất biến và chốt bản sửa hợp đồng có phiên bản, sau đó mới giao một nhiệm vụ kiểm chứng adapter với một package cụ thể. Chưa triển khai tích hợp sản phẩm.
