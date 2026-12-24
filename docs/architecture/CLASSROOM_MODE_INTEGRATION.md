> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Ranh giới tích hợp Classroom Mode

## 1. Mục tiêu và phạm vi

Theo D-010, Classroom cho phép giáo viên mở một hoạt động đã duyệt độc lập. Adventure là lớp điều phối tùy chọn dùng lại cùng activity và hợp đồng kết quả. [Hợp đồng dữ liệu](LEARNING_CAMPAIGN_DATA_CONTRACT.md) mô tả các bản ghi và quy tắc. Tài liệu này đề xuất ranh giới tích hợp, chưa cấp phép viết runtime hoặc chọn template cuối cùng.

## 2. Điểm tái sử dụng đã kiểm tra

| Vị trí | Khả năng có thật và giới hạn |
|---|---|
| [Game API v1](../../harness/core/schemas/game-api.md#L1) | API tùy chọn cho kiểm thử browser. Game phải công bố `window.__GA__` phiên bản 1. Không phải mọi package đều được bảo đảm có API này. |
| [Kernel](../../modes/guided/templates/_shared/ga-kernel.js#L65) | Triển khai state trong bộ nhớ, reset, step, snapshot, restore, tags và phase. Kernel có cơ chế checkpoint tùy chọn theo cấu hình game ở phần `checkpointSlot`, không phải kho tiến độ campaign. |
| [Runtime](../../harness/core/runtime.mjs#L70) | `loadPackage` đọc và kiểm tra ga.json cùng metadata, nạp knowledge và requirements nếu có. [serve](../../harness/core/runtime.mjs#L172) phục vụ package; [openGame](../../harness/core/runtime.mjs#L320) mở game cho kiểm tra. Không thấy hợp đồng attempt giáo dục ở các hàm này. |
| [GameHub player](../../gamehub/play.mjs#L60) | Tạo iframe, kiểm tra origin, source, id và build digest cho thông điệp ready. Sự kiện play tùy chọn là thống kê mở game. Chưa phải kênh kết quả học tập. [Server](../../gamehub/serve.mjs) tách đường phục vụ game. |
| [Editor workspace](../../harness/cli/lib/editor/workspace.mjs#L71) | Mở workspace cục bộ, [proposal](../../harness/cli/lib/editor/workspace.mjs#L113) kiểm tra revision khi sửa. Có thể tham khảo cơ chế xung đột, chưa có teacher approval hoặc publication. |
| [Source checks](../../harness/evaluation/rule-sources.mjs#L44) | Kiểm tra nguồn cho rule/build. Cần bổ sung ngữ nghĩa giáo dục, quyền nguồn và kiểm duyệt. |
| [Investigation](../../modes/guided/templates/investigation/rules/domain.js), [materializer](../../modes/guided/templates/investigation/materialize.mjs#L119) | Có thao tác mở và nối bằng chứng, nhưng luật gắn với log và thời gian của miền mẫu. [Manifest](../../modes/guided/templates/investigation/template.json) không chứng minh content binding tổng quát cho G1. |
| [Branching Story](../../modes/guided/templates/branching-story/rules/domain.js), [materializer](../../modes/guided/templates/branching-story/materialize.mjs) | Có lựa chọn và trạng thái nhánh trong game mẫu. Luật và nội dung gắn miền mẫu. Không có bằng chứng có thể thay nội dung tùy ý để thành campaign giáo dục. |
| [Mapping spike](../../education/spikes/unit-06/mapping.mjs) | Mapping thử nghiệm độc lập trên dữ liệu tổng hợp. Không cung cấp dịch vụ tiến độ hoặc xác nhận nội dung SGK. |

## 3. Game API và trách nhiệm

| API | Cách dùng đề xuất | Giới hạn |
|---|---|---|
| `state()` | Quan sát trạng thái game để kiểm tra hoặc chuyển đổi kết quả qua adapter riêng. | Không dùng toàn bộ state làm dữ liệu học sinh công khai. |
| `legalActions()` | Lấy hành động hợp lệ cho harness và kiểm thử. | Không mô tả mục tiêu hay rubric. |
| `step(action)` | Áp dụng hành động qua luật game. | Không gọi từ shell để tự điều khiển học sinh. |
| `reset(seed)` | Khởi tạo lượt mới với seed đã ghi. | Không xóa attempt cũ. |
| `status()` | Đọc playing, won hoặc lost khi game tuân thủ API. | Won/lost không đủ chứng minh đạt mục tiêu. Một activity giáo dục có thể cần hoàn thành sau sửa. |
| `snapshot()`, `restore(snapshot)` | Lưu và phục hồi trạng thái game tương thích cùng build. | Không tự cung cấp lưu bền vững, kiểm tra quyền hoặc chuyển build. |
| `actionTags(action)` | Đối chiếu tag với binding đã duyệt của activity revision. | Tag có thể rỗng hoặc không có ý nghĩa giáo dục nếu chưa kiểm tra. |
| `phase()` | Dùng nhận diện beat của game và hỗ trợ kiểm thử. | Không đồng nhất phase với chapter hoặc quest. |
| `progress()` | Heuristic 0–1 của harness cho tìm kiếm. | Không dùng làm điểm hay mastery. |

**Classroom** sở hữu danh mục activity được phép, phiên truy cập tối thiểu, lựa chọn bản phát hành, hiển thị trạng thái, lịch sử attempt và việc ghi vào tiến độ chung. Nó không điều khiển luật game. **Runtime** sở hữu vòng chơi, thao tác, phản hồi, trạng thái và snapshot của game. **Education adapter** ánh xạ package đã ghim sang activity, binding và kết quả; kiểm tra rubric, chuyển trạng thái game sang kết quả chuẩn và phát thông điệp theo hợp đồng mới. Adapter chưa có sẵn.

## 4. Ranh giới và lựa chọn đề xuất

| Quyết định kỹ thuật đề xuất | Lý do và đánh đổi | Phụ thuộc cần chốt |
|---|---|---|
| Bản ghi progress theo publication và phiên là nguồn chuẩn của campaign. | Tránh suy ra tiến độ từ điểm hoặc state của game. Có thêm kho và kiểm tra đồng thời. | Lưu cục bộ hay server, quyền truy cập và thời hạn lưu. |
| Snapshot chỉ thuộc game và ghim package digest, seed, phiên bản snapshot. | Khôi phục chính xác khi tương thích; tốn dung lượng và có thể chứa dữ liệu nhạy cảm. | Game nào hỗ trợ snapshot an toàn, chính sách lưu và xóa. |
| Package có `packageId` và digest bất biến, activity có revision riêng. | Cùng game có thể dùng trong nhiều campaign. Thay nội dung hoặc build yêu cầu duyệt lại. | Chuẩn byte để tính digest và kiểm tra artifact trước khi mở. |
| Cấp attempt ID trước khi chơi, ghi kết quả theo ID và revision progress. | Gửi lại cùng kết quả trả biên nhận cũ, payload khác bị từ chối. Tránh tính điểm hai lần. | Cơ chế giao dịch hoặc tương đương và chính sách xung đột. |
| Khôi phục đúng publication, build và snapshot version. | Không làm sai lịch sử khi có bản mới. Khi không tương thích báo lỗi, cho lượt mới. | Chính sách thu hồi, thời hạn checkpoint và đồng bộ. |
| Preview dùng bản nháp trong vùng giáo viên, student chỉ mở manifest đã duyệt. | Tách thử nghiệm khỏi phát hành. Phải kiểm tra hash và quyền ở biên truy cập. | Cơ chế xác thực tối thiểu và người được duyệt. |
| Classroom mở activity đã phát hành không cần arc hoặc quest. | Giảm phạm vi MVP và tái sử dụng cùng activity. | Chốt cách ghi progress cho phiên ẩn danh và truy cập lớp. |
| Adventure dùng cùng receipt nhưng thêm run và quest binding. | Không sửa luật game khi thêm truyện. Cần kiểm tra điều kiện và sự kiện một lần. | Quy tắc mở khóa, lựa chọn, chấm chờ và ending được duyệt. |

Ưu tiên nghiên cứu shell ngoài core và adapter theo từng package. Cách này giữ game độc lập nhưng cần kiểm chứng kết quả qua ranh giới. Runtime RPG tích hợp toàn bộ có thể thuận lợi cho truyện liền mạch, chi phí ghép và kiểm thử cao hơn. Chưa chọn backend, AI provider hoặc template theo D-007/D-008. D-009 không yêu cầu tài khoản học sinh.

## 5. Hợp đồng tích hợp đề xuất

1. Giáo viên xem trước bản nháp trong vùng riêng, kiểm tra nguồn và rubric. Phê duyệt đúng revision/hash của nội dung và package. Bộ phát hành tạo manifest bất biến.
2. Shell chọn activity từ manifest, kiểm tra quyền, cấp progress ID và attempt ID, xác minh package digest. Nạp package bằng đường cô lập đã được kiểm tra. Chỉ dùng API v1 khi adapter xác nhận phiên bản và khả năng hỗ trợ.
3. Adapter gắn mechanic ID và action tag với objective, knowledge, evidence và criterion trong activity revision. Nếu không có tag hoặc mapping chưa kiểm chứng, không suy ra bằng chứng học tập. Với game không hỗ trợ API, cần adapter chuyên biệt hoặc từ chối tích hợp.
4. Khi hoàn tất, adapter trả receipt gồm ID phiên/lượt, activity ref, digest, status, điểm tùy chọn và evidence theo tiêu chí. Bộ điều phối xác minh binding, rubric và publication, rồi ghi attempt và tăng revision progress một cách nguyên tử. Kết quả chấm tay giữ pending đến khi giáo viên ghi Assessment cho tiêu chí tương ứng.
5. Nếu iframe khác origin, thiết kế kênh thông điệp có version, loại, nonce phiên và schema. Kiểm tra origin, source window, digest và quyền ở phía nhận, chống phát lại và giới hạn kích thước. GameHub hiện chỉ kiểm tra ready trong đường dẫn đã khảo sát. Không nới sandbox/CSP. Dữ liệu phía trình duyệt không đủ tin cậy cho chấm điểm chính thức nếu thiếu xác minh phía tin cậy.

Điểm và trạng thái game không tự xác nhận mastery. Chỉ criterion đã duyệt và bằng chứng phù hợp mới được tổng hợp theo chính sách đánh giá. Snapshot riêng tư, dữ liệu nguồn và khóa API không được gửi trong package công khai. Chính sách truy cập và lưu giữ cần được chốt trước khi triển khai.

## 6. Ma trận tương thích Unit 6

Đây là đối chiếu thiết kế với [Game Package](../reports/UNIT_06_GAME_PACKAGE_DESIGN.md) và [đặc tả G1](../reports/UNIT_06_G1_IMPLEMENTATION_SPEC.md). Chưa có game hoặc adapter chạy để xác nhận tương thích runtime.

| Activity dự kiến | Tham chiếu chung | Classroom | Adventure tương lai |
|---|---|---|---|
| G1 Hồ sơ di sản | U6-K01, K03, K05, K06 và U6-R01–R08 theo đặc tả; rubric bốn hồ sơ | Mở trực tiếp, giữ điểm lần đầu và trạng thái sửa đúng | Quest dùng kết quả hoàn thành, không bắt buộc điểm tối đa |
| G2 Hội đồng bảo tồn | U6-W01–W05, U6-R01–R08, U6-S01–S05 và các tham chiếu CL/G trong thiết kế | Lưu kế hoạch, lý do, các liên kết nguồn; nhiều phương án hợp lệ | Encounter ánh xạ lựa chọn đã duyệt sang cờ truyện, không áp đặt một chiến lược |
| G3 Dẫn đường và viết leaflet | U6-C01–C04, U6-W01–W05 và V/G/S theo thiết kế | Lưu đường đi, bản viết và rubric chờ giáo viên | Quest dùng tín hiệu hoàn thành; chấm viết vẫn là bằng chứng riêng |

Cả ba là activity revision trong cùng campaign revision Unit 6 và tham chiếu knowledge/objective chung. Classroom ghi attempt vào progress của publication mà không tạo quest. Adventure gắn quest với cùng activity revision và dùng receipt đã xác minh để cập nhật run. Không thay đổi nội dung G1–G3, không tạo đáp án nghe hoặc khẳng định dữ kiện chưa kiểm chứng.

## 7. Điều kiện trước triển khai

- Chủ dự án duyệt lựa chọn chi tiết D-007/D-008, phạm vi lưu trữ và quyền truy cập; D-009 vẫn Deferred. D-010 chỉ duyệt định hướng.
- Giáo viên xác nhận nguồn, rubric và các đáp án thay thế. Chốt chính sách kết quả pending, làm lại và thu hồi bản phát hành.
- Kiểm chứng package cụ thể có API, cách tạo digest, mapping tag và snapshot tương thích. Kiểm thử trên browser và thiết bị mục tiêu trước khi coi là hỗ trợ.
- Chốt quy tắc đánh giá an toàn, quyền riêng tư, lưu và xóa dữ liệu trước pilot có người dùng.

**Nhiệm vụ kế tiếp đề xuất** là spike hợp đồng độc lập sau khi được duyệt. Chỉ thêm fixture và kiểm thử trong thư mục giáo dục riêng, không sửa core hoặc template. Nghiệm thu khi kiểm tra được tham chiếu sai, revision sai, gửi trùng, xung đột progress và phân biệt Classroom với Adventure. Chưa xây UI, database, đăng nhập hay phát hành.

Phạm vi tệp đề xuất cho spike đó gồm `education/spikes/learning-campaign/fixture.json`, `validate.mjs`, `contract.test.mjs` và `README.md` trong cùng thư mục. Dùng Node hiện có, kiểm tra độc lập, không thêm dependency. Kiểm thử thêm khôi phục đúng build, từ chối bản chưa duyệt và kết quả lặp. Việc chọn công cụ JSON Schema cho môi trường Node cần được xác nhận trước khi gọi đó là kiểm định schema đầy đủ.

## 8. Theo dõi tài liệu bằng Git

`.gitignore` ban đầu bỏ qua toàn bộ `/docs/`, dù `git ls-files docs` cho thấy tám tệp đã được theo dõi. Ngoại lệ hiện mở thư mục cha rồi tiếp tục bỏ qua các mục con, chỉ cho phép bốn tệp đặc tả/schema/fixture và báo cáo kiến trúc đã duyệt được D-010 tham chiếu. Các tài liệu khác vẫn bị bỏ qua. Không force-add hoặc thay đổi tệp không liên quan. Khi thêm tài liệu mới, xem xét ngoại lệ theo tên riêng.

## 9. Kết quả kiểm tra tài liệu

- PowerShell `Test-Json` kiểm tra cú pháp schema và fixture theo schema 2020-12 đều trả True. Ba mẫu sai phiên bản định dạng, revision bằng 0 và thiếu run ID cho Adventure đều bị từ chối.
- Đoạn kiểm tra liên bản ghi trong mục 9 của hợp đồng chạy bằng Node, fixture đạt và tám đột biến âm bị từ chối. Kiểm tra này có giới hạn ở đồ thị mẫu.
- `node --test education/spikes/unit-06/mapping.test.mjs` đạt 16/16. Kiểm tra 65 liên kết nội bộ và giới hạn dòng phát hiện 0 lỗi. `git diff --check` đạt cho thay đổi được Git theo dõi.
- Chưa chạy browser, kiểm thử tích hợp runtime, đồng bộ nhiều thiết bị hoặc kiểm thử bảo mật. Python không khả dụng trong môi trường này nên dùng Test-Json có sẵn của PowerShell. Không cài dependency.
