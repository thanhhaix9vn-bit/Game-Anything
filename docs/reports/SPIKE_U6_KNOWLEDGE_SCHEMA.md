# Khảo sát ánh xạ kiến thức Unit 6

## 1. Phạm vi và kết luận

- Nhánh `docs/ai-learning-game-studio-project-control`, HEAD `ca0b9e5ba6ed7a6a5eaf786d4170d49e72722797`. Sau `git fetch origin`, HEAD và nhánh tracking đều không có commit riêng, working tree ban đầu sạch.
- Đầu vào là [knowledge-map Unit 6](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md), một bản tổng hợp đã rà soát trang lần đầu. PDF và audio không có trong repo. Khảo sát này không xác minh lại nội dung với sách hoặc audio gốc.
- Có thể tái sử dụng hợp đồng quy tắc, đăng ký nguồn và cơ chế kiểm chứng của Game-Anything cho một phần kiến thức. Cần adapter nhỏ để giữ ID Unit 6, hai hệ số trang và trạng thái duyệt. Chưa có đường nhập trực tiếp bản đồ này vào game. Không có template nào được chứng minh có thể nhận toàn bộ bản đồ và tự sinh Heritage Guardians.
- Đề xuất thử ánh xạ và bảo toàn provenance trước khi làm game. Đây là khảo sát, chưa triển khai adapter, pipeline AI hay giao diện. D-007 và D-008 vẫn chờ chủ dự án.

## 2. Hợp đồng và luồng đã kiểm tra

| Thành phần | Bằng chứng và giới hạn |
|---|---|
| Quy tắc | [knowledge.schema.json](../../harness/core/schemas/knowledge.schema.json#L27) yêu cầu version, goal, player hoặc learner và rules. Từng rule có id dạng K + chữ số, statement, kind skill/fact, boundary, misconception, dependsOn; sourceId + section hoặc source cũ. Role phân biệt deciding/fixed/background, skill có role phải là deciding. Schema còn mô tả mechanic, verification, boundaryNote, ruleCases và learningAssessment [L123](../../harness/core/schemas/knowledge.schema.json#L123). Không có trường riêng cho trang PDF, duyệt giáo viên hoặc ID Unit 6. Schema mô tả cấu trúc, chưa chứng minh mọi đường chạy đều tự động áp dụng JSON Schema. |
| Nguồn | [requirements.schema.json](../../harness/core/schemas/requirements.schema.json#L110) mô tả ruleSources với ID slug, publisher, summary, scope public/private, version hoặc date, đúng một file hoặc URL. [ruleSourceProblems](../../harness/evaluation/rule-sources.mjs#L112) kiểm tra khai báo và liên kết; [checkRuleSources](../../harness/evaluation/rule-sources.mjs#L150) kiểm tra file đọc được, không rỗng. URL không đồng nghĩa đã tải hay xác minh nội dung. |
| Bằng chứng | [inspectSourcePassage](../../harness/evaluation/rule-sources.mjs#L44) đòi revision khớp, section, khoảng dòng 1-based gồm hai đầu và quote khớp văn bản UTF-8 trong file hoặc snapshot URL dưới design/sources. Trả digest gắn với nguồn và passage. Không kiểm tra số trang PDF hoặc suy luận ngữ nghĩa. [sourceReviewProblem](../../harness/evaluation/rule-sources.mjs#L73) đòi người dựng và người rà soát khác nhau, verdict supports, lý do và digest hiện hành. [inspectBuildSourceReview](../../harness/evaluation/rule-sources.mjs#L83) gắn rà soát với build/runtime cho từng rule deciding/fixed, có hỗ trợ skill cũ. Đây là rà soát nguồn độc lập, chưa phải hồ sơ phê duyệt giáo viên. |
| Kiểm thử | [groundTruth](../../harness/evaluation/suites.mjs#L789) kiểm tra nguồn, yêu cầu skill và phạm vi, chạy bằng chứng quy tắc và so sánh chính sách informed/misconception. [casesFor và replayRuleCases](../../harness/cli/lib/rule-evidence.mjs#L41) đòi ID duy nhất, replay cho deciding/fixed, seed và quan sát; deciding cần đối chứng hoặc witness phù hợp. [ruleEvidence](../../harness/cli/lib/rule-evidence.mjs#L239) chạy trên game. Pass kỹ thuật không chứng minh một phát biểu được sách hỗ trợ. |
| Handover | [handoverKnowledge](../../harness/cli/lib/flow.mjs#L995) tổng hợp kết quả và rà soát nguồn cho handover; [CLI publish](../../harness/cli/ga.mjs#L1867) có bước xác minh, [verify](../../harness/cli/ga.mjs#L1969) điều phối suite. Chưa thấy trong các đường này hồ sơ duyệt học liệu theo vai trò giáo viên hoặc quyền xuất bản học sinh. |
| Binding | [content-binding.md](../../harness/core/schemas/content-binding.md#L1) và [schema](../../harness/core/schemas/content-binding.schema.json#L1) định nghĩa content v1. [compileContent](../../modes/guided/templates/build.mjs#L132) kiểm tra cấu trúc và SHA-256, slot, operator, unit, tham số; [completeBoundPackage](../../modes/guided/templates/build.mjs#L186) kiểm tra kết quả và ghi binding. [adoptTarget](../../harness/cli/lib/init.mjs#L263) cần lựa chọn concept và art route khi dùng content; [initGame](../../harness/cli/lib/init.mjs#L449) yêu cầu adopt/template/pack. Đây là hợp đồng slot theo mô hình, chưa phải API nhận danh sách kiến thức tùy ý. |

Luồng đề xuất cho spike kế tiếp

```text
Unit 6 map -> adapter xác định -> rules + ruleSources + bảng liên kết
            -> kiểm tra ID, nguồn và trạng thái -> bản nháp chờ giáo viên
            -> chọn mechanic -> adapter game riêng (giai đoạn sau)
            -> replay / rà soát nguồn -> giáo viên duyệt -> xuất bản
```

Phần đầu là đề xuất, chưa tồn tại trong runtime. Phần Game-Anything có thể nạp package qua [loadPackage](../../harness/core/runtime.mjs#L70), phục vụ qua [serve](../../harness/core/runtime.mjs#L172) và mở trình duyệt qua [openGame](../../harness/core/runtime.mjs#L320). Không đưa tài liệu riêng tư vào thư mục game được phục vụ.

## 3. Ánh xạ từng trường

Trực tiếp nghĩa là có trường tương ứng về cấu trúc. Quy ước nghĩa là cần adapter và kiểm tra ngoài hợp đồng. Thiếu nghĩa là cần dữ liệu hoặc chức năng mới. Không phù hợp nghĩa là không biến thành quy tắc kiến thức chơi được trong MVP.

| Unit 6 | Đích và phân loại | Cách xử lý |
|---|---|---|
| `id`, ví dụ U6-K01, U6-R01 | Quy ước, rules[].id [L65](../../harness/core/schemas/knowledge.schema.json#L65) | ID nguồn không khớp regex K. Lập bảng một-một ID nguồn ↔ K1, K2… theo thứ tự xác định và lưu phiên bản bảng; không tái đánh số khi thêm bản ghi. Phát hiện trùng và kiểm tra dependsOn. |
| statement / meaning / idea | Trực tiếp, statement [L69](../../harness/core/schemas/knowledge.schema.json#L69) | Giữ phát biểu ngắn và giới hạn ngữ cảnh; một ý mỗi rule. Không biến toàn bộ mục tiêu học thành sự kiện. |
| misconception, dependsOn, role | Quy ước, các trường bắt buộc hoặc có điều kiện [L39](../../harness/core/schemas/knowledge.schema.json#L39) | Bản đồ không cung cấp ngộ nhận hay phụ thuộc chính thức. Dùng mảng rỗng khi chưa có phụ thuộc; ghi ngộ nhận giả định có nhãn hypothesised hoặc yêu cầu rà soát. Chọn role theo hành động thực tế, không tự suy ra quan hệ nhân quả. |
| loại K, V, R, S, W, C, CL, G, P | Quy ước, kind [L72](../../harness/core/schemas/knowledge.schema.json#L72) | Chỉ skill nếu người chơi thực hành quyết định; fact cho thông tin nền hoặc điều kiện cố định. Giữ loại gốc trong bảng liên kết vì enum chỉ có skill/fact. Không ép từ vựng hay phát âm thành skill khi chưa có phép đo. |
| document, unit, edition | Quy ước, ruleSources + sourceId [L110](../../harness/core/schemas/requirements.schema.json#L110) | Dùng slug ổn định cho ấn bản, metadata publisher/version được xác nhận; giữ tên file và unit trong bảng liên kết. Không tự tạo ngày, phiên bản hay hash PDF chưa có. File riêng tư chỉ đăng ký khi có bản UTF-8 được phép sử dụng. |
| printed_page, pdf_page | Quy ước, section [L112](../../harness/core/schemas/knowledge.schema.json#L112) | Ví dụ trang in 69 ↔ PDF 70 theo bảng trang Unit 6. Ghi cả hai vào nhãn section và hai số nguyên trong bảng liên kết. Không coi dòng UTF-8 là trang PDF. |
| section, paragraph, task | Quy ước, section + passage.lines | Ghi Reading, đoạn A hoặc Listening, task 3 khi map có. Dòng passage phải lấy từ văn bản thực tế đã chuẩn hóa và có bảng nối về trang; không suy ra dòng từ số trang. |
| evidence_status | Thiếu trường tương đương | Giữ riêng textbook_page_reviewed, audio_or_transcript_pending, external_source_required. Đây là trạng thái của bản đồ, không phải bằng chứng đã kiểm tra sách trong spike. Chặn dùng nội dung chưa xác minh làm đáp án. |
| uncertainty, accuracy | Quy ước, boundary + boundaryNote | exact/simplified/fictionalised nói về phạm vi mô hình. Không dùng boundary thay trạng thái duyệt. Với U6-K02 giữ cách sách giới thiệu; không khẳng định trạng thái UNESCO hiện tại. |
| teacher_review | Thiếu | Đề xuất trạng thái pending/approved/rejected theo phiên bản trong hồ sơ ngoài rule; lưu người duyệt, thời điểm, lý do và digest. Sửa nội dung phải duyệt lại. Source review không thay thế duyệt sư phạm. |
| game_use / game_use inference | Quy ước, mechanic + bảng liên kết | Tách đề xuất thiết kế khỏi statement có nguồn. mechanic mô tả hành động và hậu quả; liên kết mechanic ID với ID Unit 6 và K ID ở bảng ngoài. |
| mục tiêu bài học §3 | Quy ước, goal / objective | Chọn mục tiêu quan sát được cho từng game; giữ danh sách mục tiêu gốc trong bản đồ. Không coi điểm game là bằng chứng đạt cả 10 mục tiêu. |
| source quote và revision | Thiếu bằng chứng gốc trong repo | Bản đồ là diễn giải, không được gắn nhãn trích nguyên văn sách. Chỉ tạo passage có quote/dòng sau khi có nguồn được phép và xác minh. Có thể dùng bản đồ làm nguồn thứ cấp với nhãn rõ ràng để thử adapter, không thay thế đối chiếu sách. |
| ruleCases / verification | Quy ước, bằng chứng thực thi | Viết ca độc lập từ kiến thức, hành động và trạng thái quan sát; chỉ tạo sau khi có game thật. Không tự tạo PASS hay learningAssessment từ map. |
| U6-L02/L03 và câu trả lời audio | Không phù hợp cho MVP hiện tại | Chỉ giữ mục tiêu và khung câu hỏi. Không tạo đáp án hoặc transcript khi thiếu audio chính thức. L04 là gợi ý nhìn thấy, chưa xác minh câu trả lời. |
| U6-CL03/CL04 luật và mức phạt | Không phù hợp làm dữ kiện hiện hành | Có thể giữ dưới dạng ví dụ theo sách, cần nguồn chính thức riêng nếu trình bày luật hiện hành. Không biến số tiền thành luật game hay lời khuyên pháp lý. |
| ngân sách, điểm, địa điểm hư cấu §4 | Quy ước, dữ liệu thiết kế riêng | Gắn nhãn design_inference, không dẫn như sự thật trong sách. Nếu mô phỏng thì boundary fictionalised cho phần thiết kế và ghi lý do. Giá trị số do thiết kế, cần giáo viên duyệt. |

Nguồn của bảng là [Unit 6 §2–§5](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md#2-knowledge-inventory) và [bảng trang §7](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md#7-source-page-map). Ví dụ U6-R01 có vị trí đoạn A, trang in 69/PDF 70 theo bản đồ. Không tự suy ra vị trí chi tiết hơn khi bản đồ chỉ ghi trang.

## 4. Cơ chế game và template

| Ứng viên | Bằng chứng mã và đánh giá |
|---|---|
| Investigation | [rules/domain.js](../../modes/guided/templates/investigation/rules/domain.js#L9) có hai tham số quy tắc, kiểm tra nguồn/độ lệch thời gian; [apply](../../modes/guided/templates/investigation/rules/domain.js#L89) cho mở, nối, kết luận và phản hồi. [materialize](../../modes/guided/templates/investigation/materialize.mjs#L119) kiểm tra cấu hình cố định sáu hồ sơ, ba mục tiêu, ngân sách; [levels](../../modes/guided/templates/investigation/materialize.mjs#L219) gắn K1/K2 vào các chặng. Hợp với đọc chứng cứ, chọn bằng chứng cho chẩn đoán. Cơ chế đồng hồ và nguồn log không mô tả bảo tồn, cần thiết kế rule và quan sát mới. [rules.test.mjs](../../modes/guided/templates/investigation/rules.test.mjs#L27) kiểm tra đối chứng và biên, có thể học cách viết test. |
| Branching Story | [branch-graph](../../modes/guided/templates/branching-story/design/branch-graph.json#L15) có nút và nhánh phụ thuộc trạng thái; [domain.apply](../../modes/guided/templates/branching-story/rules/domain.js#L107) cập nhật thời gian, niềm tin, độ phủ, quyền; [finish](../../modes/guided/templates/branching-story/rules/domain.js#L87) quyết định kết cục. [materialize](../../modes/guided/templates/branching-story/materialize.mjs#L54) gắn chủ đề cấp phép và nguồn cố định. Hợp thảo luận, lựa chọn phương án và hậu quả. Cần thay mô hình quyền và nội dung, không chỉ đổi nhãn. [template.test.mjs](../../modes/guided/templates/branching-story/template.test.mjs#L39) kiểm tra đường đi, đối chứng và kết cục. |

Cả hai [manifest Investigation](../../modes/guided/templates/investigation/template.json#L55) và [manifest Branching Story](../../modes/guided/templates/branching-story/template.json#L55) khai báo materializer, không khai báo contentBinding v1. Theme/copy hiện có có giới hạn theo miền; chưa có chứng cứ có thể đưa JSON Unit 6 vào để chạy ngay. [City Builder](../../modes/guided/templates/city-builder/template.json#L9) có binding nhưng slot dùng đơn vị và toán tử tải nước/chất rắn, nên chưa ưu tiên cho bài này.

Đề nghị chủ dự án cân nhắc Branching Story trước cho lựa chọn phương án và hội thoại, hoặc Investigation cho nhiệm vụ đọc bằng chứng. Không chọn thay chủ dự án. Vòng lặp khám phá → chẩn đoán → lập kế hoạch → trao đổi → hành động → đánh giá cần mô hình riêng; hai ứng viên chỉ bao phủ một phần. Ví dụ U6-R01–R03 có thể hỗ trợ lựa chọn chiến dịch, U6-W01–W04 hỗ trợ phân biệt hai loại vấn đề, U6-S05 hỗ trợ đối thoại. U6-C01–C04 là cơ chế chỉ đường phụ; U6-V/G dùng trong lời thoại có mục đích. Điểm, chi phí và kết cục cụ thể là thiết kế mới. Việc AI thay nội dung phải qua adapter và kiểm tra liên kết, chưa có generator Unit 6.

## 5. Ranh giới tích hợp nhỏ nhất

Đề xuất module độc lập đọc dữ liệu đã chuẩn hóa và sinh bản nháp `knowledge`, khai báo nguồn và bảng liên kết. Giữ bảng liên kết bên ngoài game package công khai. Mỗi dòng nối ID gốc, K ID, loại, vị trí kép, trạng thái bằng chứng, cờ duyệt, nguồn gốc phát biểu và mechanic. Các nguồn thiết kế có ID riêng. Không sửa schema upstream. Sau khi có phê duyệt, adapter game chỉ lấy rule hợp lệ, ghi liên kết mechanic và tạo ca replay theo API game. Nếu cấu trúc hiện có không đủ để biểu diễn rule, giữ dữ liệu giáo dục ở module ngoài và ghi rõ phần không ánh xạ được.

Hồ sơ duyệt cần gắn digest của bản nháp và game với người duyệt, thời gian, quyết định và lý do. Khi nội dung hoặc liên kết nguồn thay đổi, hủy hiệu lực duyệt. Đối chiếu quote chỉ kiểm tra tính toàn vẹn văn bản. Giáo viên phải kiểm tra ý nghĩa, độ phù hợp lớp 11 và ranh giới giữa dữ kiện với hư cấu. Không xuất bản khi thiếu nguồn, còn trạng thái chờ hoặc bị từ chối. Cơ chế này là đề xuất mới.

## 6. Spike triển khai kế tiếp, chờ phê duyệt

Phạm vi đề xuất chỉ kiểm tra ánh xạ thuần, chưa gọi AI hay sinh game. Các tệp sau chưa được tạo trong nhiệm vụ này.

| Tệp đề xuất | Công việc |
|---|---|
| `education/spikes/unit-06/fixture.json` | Fixture nhỏ tự viết, gắn nhãn tổng hợp, gồm ID K/R/L/CL và trang kép; không chứa PDF hay ảnh sách. |
| `education/spikes/unit-06/mapping.mjs` | Hàm thuần nhận record, bảng ID đã lưu và metadata nguồn; trả rule + sidecar hoặc lỗi có mã. Không sửa core. |
| `education/spikes/unit-06/mapping.test.mjs` | Node test kiểm tra ID ổn định khi thêm bản ghi, trùng ID, nguồn thiếu, trang kép, pending/audio, design inference và lỗi dùng nguồn private cho public. |
| `education/spikes/unit-06/README.md` | Hướng dẫn chạy, quy ước ID, trường chưa ánh xạ, giới hạn nguồn và kết quả. |

Nghiệm thu đề xuất

1. Chạy `node --test education/spikes/unit-06/mapping.test.mjs` không cần cài dependency.
2. Kết quả xác định, ID cũ không đổi khi thêm record; không tạo rule quyết định từ nội dung chưa đủ bằng chứng.
3. Rule đầu ra đáp ứng các trường bắt buộc của knowledge schema, sourceId trỏ tới nguồn khai báo, bảng liên kết giữ đủ trang in/PDF và vị trí. Test trường bắt buộc tự viết không được gọi là kiểm chứng JSON Schema đầy đủ.
4. Giữ design inference tách khỏi textbook evidence, không sinh quote giả, không công bố private; không tuyên bố đã có teacher approval.
5. Chủ dự án xem xét kết quả trước khi cho phép spike game và xác nhận template. Bộ test game thực tế và đối chiếu tài liệu gốc là cổng tiếp theo.

## 7. Rủi ro và quyết định

- D-007 vẫn Open. Xử lý cục bộ giảm việc gửi tài liệu nhưng đòi năng lực máy và vận hành mô hình. Dịch vụ cloud có thể đơn giản hóa tích hợp nhưng phát sinh chi phí, điều khoản lưu giữ và yêu cầu đồng ý. Phương án lai cho phép trích xuất tại máy, chỉ gửi đoạn được phép. Cần chốt nhà cung cấp, ngân sách, quyền truy cập và nơi lưu khóa trước khi tích hợp.
- D-008 vẫn Proposed. PDF văn bản, DOCX và PPTX là phạm vi đề xuất; OCR, sơ đồ và audio cần đánh giá riêng. Chưa khảo sát thư viện nhập tài liệu trong spike này. Chủ dự án cần duyệt định dạng, template và giới hạn nguồn.
- PDF gốc và audio chưa được truy cập. Không thể xác nhận trực tiếp trích dẫn sách, offset trang cho từng bản in khác hoặc đáp án nghe. Nội dung pháp lý và trạng thái di sản hiện hành cần nguồn chính thức riêng.
- Validator so khớp text và digest, chưa xác nhận ý nghĩa hay chất lượng sư phạm. Nguồn private và bản quyền cần quy trình truy cập, lưu giữ và phân phối được phép. Không đưa sách vào Git hoặc game công khai.
- Game có kiểm thử logic Node, chưa kiểm chứng trình duyệt điện thoại trong spike này. Giao diện, khả năng tiếp cận và độ phù hợp lớp học cần thử ở giai đoạn game.
- Chủ dự án cần duyệt ranh giới adapter, cách lưu ID và hồ sơ duyệt, lựa chọn template, phạm vi kiểm chứng nguồn và điều kiện xuất bản. Phase 0 còn các tiêu chí chưa hoàn tất.

## 8. Lệnh và kết quả thực tế

- `git status --short --branch`, `git log -1 --format='%H %s'`, `git remote -v`, `git branch -vv` — đúng nhánh tài liệu, working tree sạch ban đầu.
- `git fetch origin` — thành công. `git rev-list --left-right --count HEAD...origin/docs/ai-learning-game-studio-project-control` — 0 và 0.
- Đọc bằng `Get-Content` các tài liệu điều khiển, bản đồ, schema, mã nguồn và test nêu trên. Dùng `rg -n` và `git ls-files` để tìm symbol và file.
- `node --version` — v26.15.0.
- `node --test harness/cli/test/rule-sources.test.mjs modes/guided/templates/branching-story/template.test.mjs modes/guided/templates/investigation/rules.test.mjs` — 24 test, 21 pass, 3 fail. Hai template qua các test đã chạy. Ba lỗi ở rule-sources gồm file không được coi là regular/readable, symlink bị Windows từ chối EPERM và kiểm tra CLI báo Expected a regular package file. Chưa xác định đầy đủ nguyên nhân của hai lỗi regular-file; không sửa mã hay nới kiểm tra bảo mật trong spike.
- Không chạy build, browser hoặc xuất bản. Không cài dependency, không sửa schema hay test.
