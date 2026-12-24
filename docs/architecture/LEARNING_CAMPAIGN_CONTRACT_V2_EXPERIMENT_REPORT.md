> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Báo cáo thử nghiệm Learning Campaign Contract v2

## 1. Kết quả

Đã tạo [thử nghiệm độc lập](../../experiments/learning-campaign-contract-v2/README.md), [đề xuất hợp đồng](LEARNING_CAMPAIGN_CONTRACT_V2_PROPOSAL.md) và [hướng dẫn migration](LEARNING_CAMPAIGN_V1_V2_MIGRATION.md). D-011 ghi nhận P1–P3 do chủ dự án xác nhận. D-007 Open, D-008 Proposed, D-009 Deferred, D-010 Confirmed giữ nguyên. Phase 0 còn mở. Chưa cho phép tích hợp runtime.

## 2. Phạm vi

| Tệp | Vai trò |
|---|---|
| schema-definitions.mjs và schemas/ | 14 schema thử nghiệm cho nội dung, run, event, projection, reservation, checkpoint, snapshot, receipt, verification, review, publication, lifecycle, attempt và assessment. |
| contract.mjs | Hash đồ thị phụ thuộc, review head, manifest và lifecycle bất biến trong bộ nhớ. |
| run.mjs | Reducer replay, điều kiện seq, chống gửi trùng, checkpoint metadata, Classroom độc lập, kết quả claimed và assessment riêng. |
| fixtures.mjs và fixtures/ | Dữ liệu tổng hợp dương và các đột biến âm. |
| contract.test.mjs | 32 test hành vi, gồm 26 tình huống bắt buộc và 6 tình huống bổ sung. |
| migration.mjs | Đánh giá chuyển đổi v1, báo cáo từng bản ghi và phân loại legacy. |
| validate-schemas.ps1 | Kiểm tra mẫu bằng PowerShell Test-Json độc lập. |

Các đường dẫn trong bảng thuộc experiments/learning-campaign-contract-v2/. Không thay đổi schema v1, spike cũ, core, runtime, template hay dependency.

## 3. Bất biến và bằng chứng thử

| Yêu cầu | Test trong contract.test.mjs | Kết quả |
|---|---|---|
| Replay sau khởi động lại, giữ retry | R01 | PASS |
| Hai lệnh cùng expectedSeq | R02 | PASS |
| Retry giống và khác payload | R03–R04 | PASS |
| Thiếu attempt hoặc dùng attempt của run khác | R05–R06 | PASS |
| Checkpoint sai build, adapter, seed hoặc attempt | R07 | PASS |
| Classroom không cần Adventure | R08 | PASS |
| Approval bị thay thế và revision cũ | P09–P10 | PASS |
| Source thay đổi làm đổi manifest | P11 | PASS |
| Thu hồi giữ lịch sử, publication mới không đổi phiên cũ | P12–P13 | PASS |
| Score tự khai, trường verified giả và checksum tính lại | T14–T16 | PASS |
| Sai digest, thiếu verifier và chấm tay riêng | T17–T19 | PASS |
| Assessment root, fork, cycle, score không sinh mastery, giữ bản cũ | A20–A23 | PASS |
| Classroom độc lập, tái sử dụng activity, tiến độ tách biệt | M24–M26 | PASS |
| Kiểu dữ liệu, ending, ghi thất bại, replay lỗi, verifier stub và migration | S27–S32 | PASS |

T16 chứng minh checksum tính lại có thể vượt kiểm tra tính toàn vẹn của dữ liệu client, nhưng không tạo kết quả verified. A21 kiểm tra các yêu cầu tạo cycle/fork bị chặn bởi quy tắc head hiện hành. R02 mô phỏng hai lệnh tuần tự cùng phiên bản, chưa kiểm thử cạnh tranh giữa nhiều tiến trình.

## 4. Lệnh và kết quả

Môi trường Windows, Node v26.15.0, PowerShell 7.7.0.

~~~text
node experiments/learning-campaign-contract-v2/schema-definitions.mjs --write
node experiments/learning-campaign-contract-v2/fixtures.mjs --write
node --test experiments/learning-campaign-contract-v2/contract.test.mjs
node --test experiments/learning-campaign-contract-spike/contract.test.mjs
node --test education/spikes/unit-06/mapping.test.mjs
& ./experiments/learning-campaign-contract-v2/validate-schemas.ps1
node experiments/learning-campaign-contract-v2/migration.mjs docs/architecture/learning-campaign.fixture.json | Out-Null
git diff --check
~~~

- V2 32 PASS, 0 FAIL. Lần chạy đầu 31 PASS, 1 FAIL do kỳ vọng thông báo lỗi của test T15 khác vị trí kiểm tra schema. Đã sửa kỳ vọng fixture và chạy lại.
- Spike v1 21 PASS, 0 FAIL. Mapping Unit 6 16 PASS, 0 FAIL.
- Test-Json chấp nhận 14 mẫu tương ứng 14 schema. Bộ Node dùng tập keyword giới hạn. Kiểm tra mẫu độc lập này chưa chứng minh mọi trường hợp JSON Schema 2020-12.
- Migration fixture v1 tạo 9 node ứng viên, giữ lịch sử ở trạng thái legacy, không tạo event hoặc approval. Báo cáo CLI chỉ in JSON.
- git diff --check đạt trên tệp được theo dõi. Kiểm tra staged diff được thực hiện trước commit để bao gồm tệp mới.

## 5. Giới hạn và rủi ro

- Kho RAM, export/restore JSON và thao tác đồng bộ mô phỏng ranh giới nguyên tử. Chưa có database, giao dịch bền vững, khóa liên tiến trình hoặc thử nghiệm mất điện. Restore chỉ nhận archive từ kho tin cậy. Hash công khai không xác thực archive.
- Đồ thị dependency do fixture khai báo. Bộ biên dịch nội dung thật phải kiểm tra closure đầy đủ, liên kết, rubric, quyền nguồn và artifact thực. Chưa kiểm tra tính đúng ngữ nghĩa kiến thức.
- Verifier là hàm do bên tin cậy cấp, test dùng stub trả hash của receipt. Chưa có replay gameplay được xác thực hoặc đánh giá tự động tin cậy. Một game không hỗ trợ replay vẫn có thể trả claimed.
- Checkpoint chỉ ghi metadata và tham chiếu snapshot. Hàm checkSnapshot kiểm tra identity và digest. Snapshot do client sửa rồi băm lại vẫn có thể qua kiểm tra tính toàn vẹn. Không dùng nó để xác nhận tiến độ hoặc mastery.
- Không có xác thực, phân quyền, lưu trữ, UI, game thật hay tích hợp trình duyệt. Caller của API thử được giả định tin cậy. Không cho client gọi trực tiếp các lệnh quản trị, restore, review, revoke, assess hoặc verifier.
- Review và assessment có một head cho mỗi khóa. Chính sách nhiều người duyệt, quyền thu hồi, phiên đang chạy khi thu hồi, quyền riêng tư và thời hạn lưu cần chủ dự án xác nhận.
- Migration chỉ kiểm tra hình dạng v1 và DAG ứng viên. Chưa kiểm tra đầy đủ ngữ nghĩa v1, artifact và quyền nguồn. Không suy ra history hoặc verified từ dữ liệu thiếu.

## 6. Bước tiếp theo cần xem xét

1. Chủ dự án phản biện bất biến, mức tin cậy và chính sách thu hồi phiên đang chạy.
2. Chốt phạm vi lưu trữ, truy cập, quyền riêng tư và cách xác minh theo các quyết định còn mở.
3. Sau phê duyệt riêng, kiểm chứng dependency closure và một adapter với package cụ thể. Thử nghiệm lưu bền và cạnh tranh cần nhiệm vụ riêng.
4. Chỉ tích hợp runtime sau khi đạt các điều kiện đã duyệt. Không triển khai tiếp trong nhiệm vụ này.
