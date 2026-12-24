# Learning Campaign Contract v2 experiment

Thử nghiệm Node độc lập, không cài dependency, không tích hợp ứng dụng. Xem [đề xuất](../../docs/architecture/LEARNING_CAMPAIGN_CONTRACT_V2_PROPOSAL.md), [migration](../../docs/architecture/LEARNING_CAMPAIGN_V1_V2_MIGRATION.md) và [báo cáo](../../docs/architecture/LEARNING_CAMPAIGN_CONTRACT_V2_EXPERIMENT_REPORT.md).

## Chạy từ root

~~~text
node --test experiments/learning-campaign-contract-v2/contract.test.mjs
~~~

PowerShell 7 đối chiếu schema bằng Test-Json

~~~powershell
& ./experiments/learning-campaign-contract-v2/validate-schemas.ps1
~~~

Schema và fixture được sinh lại một cách xác định bằng các lệnh sau. Chúng chỉ ghi vào thư mục thử nghiệm.

~~~text
node experiments/learning-campaign-contract-v2/schema-definitions.mjs --write
node experiments/learning-campaign-contract-v2/fixtures.mjs --write
~~~

Đánh giá ứng viên migration, chỉ in báo cáo

~~~text
node experiments/learning-campaign-contract-v2/migration.mjs docs/architecture/learning-campaign.fixture.json
~~~

## Thành phần

- schema-definitions.mjs và schemas/ chứa schema 2020-12 thử nghiệm theo nhóm dữ liệu.
- schema-subset.mjs là bản sao bộ kiểm tra keyword giới hạn của spike v1. Không phải validator JSON Schema tổng quát.
- contract.mjs kiểm tra đồ thị nội dung, manifest, review head và publication lifecycle.
- run.mjs thử event replay, idempotency, checkpoint, Classroom độc lập, receipt, verifier được cấp từ bên tin cậy và assessment.
- fixtures.mjs sinh positive.json tổng hợp. negative.json chứa các đột biến được dùng trong test.
- migration.mjs chỉ tạo ứng viên nội dung và báo cáo legacy, không tự phát hành hoặc viết vào kho.
- contract.test.mjs chứa 32 test theo hành vi. validate-schemas.ps1 kiểm tra mẫu của 14 schema bằng bộ kiểm tra độc lập.

## Ranh giới

Mọi API trong thử nghiệm giả định caller có thẩm quyền. Không công khai execute, restoreRun, review, revoke, assess hoặc verifier cho client. Kho RAM và export JSON không cung cấp độ bền, khóa liên tiến trình hay bảo mật. Verifier trong test là stub. Snapshot và checksum không chứng minh trạng thái gameplay. Xem báo cáo để biết các điểm chưa kiểm chứng.
