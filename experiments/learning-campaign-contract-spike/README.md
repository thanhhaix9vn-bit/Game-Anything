# Learning Campaign Contract Spike

Thử nghiệm độc lập trong bộ nhớ. Không kết nối ứng dụng, không phát hành game, không có cơ sở dữ liệu hay xác thực. Dùng Node theo yêu cầu của repo, không cài dependency.

## Chạy từ root repository

```text
node --test experiments/learning-campaign-contract-spike/contract.test.mjs
git diff --check
```

Trên PowerShell 7 có thể kiểm tra fixture độc lập bằng bộ kiểm tra JSON Schema của PowerShell

```powershell
$schema = Get-Content docs/architecture/learning-campaign.schema.json -Raw
foreach ($argsSet in @("1,true","2,true","1,false")) {
  $json = node --input-type=module -e "import {unit6Fixture} from './experiments/learning-campaign-contract-spike/fixtures.mjs'; console.log(JSON.stringify(unit6Fixture($argsSet)));"
  "$argsSet : $(Test-Json -Json $json -Schema $schema -ErrorAction Stop)"
}
```

## Thành phần

- `fixtures.mjs` đọc fixture hợp đồng và dựng ba biến thể Unit 6. ID và vị trí lấy từ knowledge map. Nhãn nội dung, package digest, review và người học đều là dữ liệu mô phỏng. Không chứa SGK, audio hoặc game G1–G3 thật.
- `schema-subset.mjs` kiểm tra tập keyword hiện có của schema v1, từ chối keyword chưa hỗ trợ. Đây không phải validator JSON Schema tổng quát. Test-Json ở trên là phép đối chiếu độc lập cho fixture.
- `contract.mjs` kiểm tra tham chiếu, quan hệ, revision, phê duyệt, hash và đồ thị giới hạn.
- `runtime-adapter.mjs` nạp kernel upstream bằng VM và chạy luật thử tổng hợp. Adapter chỉ xuất receipt và checkpoint, không cho kernel ghi kho campaign.
- `memory-campaign.mjs` giữ publication, phiên, attempt, lựa chọn và kết quả chấm trong bộ nhớ. Người gọi giả lập danh tính và quyền giáo viên. Không dùng cho người học thật.
- `contract.test.mjs` chạy các tình huống T01–T20. Mỗi test tạo kho độc lập.

## Giới hạn

Kernel thật được chạy trong Node VM, chưa chạy trang browser hoặc iframe. Luật chơi và package là test double. Không xác minh tính đúng của SGK, quyền nguồn, tính toàn vẹn trước người chơi gian lận, độ bền khi tắt tiến trình hay quyền truy cập thực tế. Checksum checkpoint chỉ phát hiện thay đổi vô ý. Các thay đổi đề xuất cho schema được ghi trong [báo cáo](../../docs/architecture/LEARNING_CAMPAIGN_CONTRACT_SPIKE_REPORT.md).
