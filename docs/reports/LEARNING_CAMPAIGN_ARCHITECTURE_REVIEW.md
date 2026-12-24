> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](../architecture/HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Learning Campaign — Báo cáo rà soát kiến trúc

## 1. Phạm vi và trạng thái

Thiết kế trên nền commit `436f72dfd44a23835a09d2ed895893453e40da5a`, nhánh `docs/ai-learning-game-studio-project-control`. Chủ dự án đã duyệt định hướng kiến trúc theo D-010. Các lựa chọn triển khai chi tiết vẫn cần phê duyệt riêng. Chưa có triển khai campaign, game, dịch vụ lưu trữ hoặc phát hành. Không thay đổi core, schema upstream, template hay dependency.

Một Unit có một **LearningCampaign** ở cấp định danh và các bản sửa đổi. Classroom Mode mở từng hoạt động ngắn độc lập. Adventure Mode có thể bổ sung một hành trình truyện liên tục trên cùng nội dung học tập. Hai chế độ dùng chung knowledge core, mục tiêu, dẫn nguồn và hợp đồng ghi nhận tiến độ. Không cần viết truyện RPG để phát triển G1–G3.

Tài liệu nền gồm [Game Package Unit 6](UNIT_06_GAME_PACKAGE_DESIGN.md), [đặc tả G1](UNIT_06_G1_IMPLEMENTATION_SPEC.md), [knowledge map](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md) và [quyết định dự án](../../DECISIONS.md). Knowledge map là rà soát lần đầu, chưa đối chiếu lại PDF gốc trong nhiệm vụ này. Audio hoặc transcript chưa có không tạo đáp án Listening. D-007 vẫn Open, D-008 vẫn Proposed và D-009 vẫn Deferred.

## 2. Nền tảng thực tế và giới hạn

| Thành phần | Bằng chứng trong repo | Cách sử dụng |
|---|---|---|
| Hợp đồng game | [game-api.md](../../harness/core/schemas/game-api.md), phần đầu và mục Package metadata | `reset(seed)`, `state`, `status`, `legalActions`, `step`, `snapshot/restore` hỗ trợ kiểm thử và khôi phục trạng thái game nếu game tuân thủ API. `progress()` là heuristic cho tìm kiếm, chưa phải mức đạt mục tiêu học tập. |
| Cấu trúc campaign của upstream | [structure-witness.md](../../harness/core/schemas/structure-witness.md), phần đầu và Human pacing | Hợp đồng tùy chọn ghim cấu trúc thiết kế, các route và witness để kiểm chứng game. Các hook `structureWitness`, `structureParameters`, `setStructureParameter` phục vụ kiểm tra thiết kế. Không cung cấp mô hình Unit, hồ sơ học sinh hay xuất bản giáo dục. |
| Runtime | [runtime.mjs](../../harness/core/runtime.mjs), các hàm `loadPackage`, `openPackageFile`, `serve`, `openGame` | Có cơ chế nạp và mở game package. Chưa coi package là bản phát hành campaign có phê duyệt. |
| GameHub | [play.mjs](../../gamehub/play.mjs), phần tạo iframe và `onReady`; [serve.mjs](../../gamehub/serve.mjs) | Cô lập origin, kiểm tra nguồn và digest của thông điệp ready, có thể gửi sự kiện play nếu cấu hình. Chưa thấy giao thức gửi kết quả học tập, lưu campaign hoặc phân quyền học sinh trong các đoạn này. |
| Editor | [workspace.mjs](../../harness/cli/lib/editor/workspace.mjs), `openWorkspace`, kiểm tra xung đột revision và `save`; [index.mjs](../../harness/cli/lib/editor/index.mjs) trong cùng thư mục | Có workspace chỉnh sửa cục bộ và kiểm soát xung đột. Chưa có quy trình duyệt theo vai trò, xuất bản hay lịch sử học tập của giáo viên. |
| Kiểm tra nguồn | [rule-sources.mjs](../../harness/evaluation/rule-sources.mjs), `inspectSourcePassage`, `sourceReviewProblem`, `inspectBuildSourceReview` | Có kiểm tra nguồn phục vụ rule/build. Đối chiếu vị trí hoặc chuỗi không xác nhận ý nghĩa diễn giải và không thay thế duyệt nội dung giáo dục. |
| Template | [Branching Story rules](../../modes/guided/templates/branching-story/rules/domain.js), [materialize](../../modes/guided/templates/branching-story/materialize.mjs); [Investigation rules](../../modes/guided/templates/investigation/rules/domain.js), [materialize](../../modes/guided/templates/investigation/materialize.mjs) | Có thể học từ mô hình lựa chọn, trạng thái và điều tra. Các luật và nội dung mẫu gắn với miền cụ thể, chưa có bằng chứng chúng nạp campaign giáo dục tổng quát. Không giả định thay dữ liệu là đủ. |
| Spike giáo dục | [mapping.mjs](../../education/spikes/unit-06/mapping.mjs), [README](../../education/spikes/unit-06/README.md) | Mapping xác định trên fixture tổng hợp, hữu ích để nghiên cứu hợp đồng. Không chứng minh nguồn SGK, không phải dịch vụ knowledge hay bộ kiểm định đầy đủ. |

Nên đặt bộ điều phối giáo dục bên ngoài core. Adapter tương lai cần kiểm tra tính tương thích theo từng game và package. Snapshot chỉ đại diện cho game có hỗ trợ, không tự trở thành tiến độ dài hạn. Kiểm tra browser và thiết bị thực vẫn cần thực hiện khi có prototype được duyệt.

## 3. Mô hình dữ liệu đề xuất

Các tên sau là **hợp đồng logic mới**, chưa phải schema hoặc API đã tồn tại. ID ổn định qua sửa đổi; tham chiếu nội dung luôn ghim revision cụ thể. Một campaign có thể có nhiều bản nháp và bản phát hành.

```text
LearningCampaign (campaignId, unitId)
  └─ CampaignRevision (revisionId, parentRevisionId, contentHash)
       ├─ KnowledgeCoreRevision
       │    ├─ KnowledgeItemRevision ─ EvidenceLink ─ SourceRevision + Locator
       │    └─ LearningObjectiveRevision ─ ObjectiveKnowledgeLink
       ├─ GameActivityRevision ─ Knowledge/Objective binding ─ GameBuildRef
       ├─ StoryArc? ─ Chapter ─ Quest graph ─ ActivityBinding ─ GameActivityRevision
       └─ ReviewRecord(s) ─ approved dependency hashes
                └─ Publication (immutable manifest, approved revision)
                     ├─ CampaignRun ─ QuestState / CharacterState / ChoiceEvent
                     └─ ActivityAttempt ─ Result / ObjectiveEvidence
                              └─ optional CampaignRun reference
```

| Thực thể | Trường và trách nhiệm chính |
|---|---|
| LearningCampaign | `campaignId`, `unitId`, tên, con trỏ bản nháp và bản phát hành. Một Unit có thể có các phiên bản campaign theo thời gian. |
| CampaignRevision | `revisionId`, `parentRevisionId`, `knowledgeCoreRevisionId`, danh sách activity revision, arc tùy chọn, hash manifest. Bản đã phát hành bất biến. |
| SourceRevision / EvidenceLink | `sourceId`, revision/hash, loại và quyền truy cập; locator gồm trang in/PDF, section hoặc slide/đoạn nếu có, trạng thái xác minh, người và thời điểm duyệt. Giữ khoảng trang khi nguồn chỉ có khoảng. |
| KnowledgeItemRevision | ID kiến thức ổn định, nội dung diễn giải, loại `textbook_evidence` hoặc `design_inference`, evidence links, trạng thái chờ/đã duyệt/từ chối. Suy luận thiết kế liên kết nguồn nhưng không nhận là dữ kiện SGK. |
| LearningObjectiveRevision | ID mục tiêu, mô tả quan sát được, knowledge IDs và tiêu chí đánh giá. Không suy ra mức thành thạo chỉ từ một điểm số game. |
| StoryArc / Chapter | Arc tùy chọn chứa bối cảnh, các chapter và ending; chapter nhóm quest, điều kiện vào và thứ tự trình bày. Classroom không đòi arc. |
| Quest | ID ổn định, mục tiêu, điều kiện vào/hoàn thành, lựa chọn và chuyển tiếp, tham chiếu activity. Quest là điều phối, không chứa luật chơi riêng của game. |
| GameActivity / ActivityBinding | ID và revision nội dung, mục tiêu, knowledge/evidence bindings, rubric, build digest; binding xác định vị trí trong quest và cách chuyển kết quả. Một activity revision có thể được dùng nhiều nơi. |
| ReviewRecord | Đối tượng và revision/hash được duyệt, phạm vi, người duyệt, trạng thái, nhận xét, thời gian, bằng chứng phụ thuộc. Không sao chép trạng thái duyệt sang bản sửa mới. |
| Publication | ID, manifest đã duyệt, tập revision/build digest, thời gian và trạng thái khả dụng. Chỉ chứa nội dung được phép phát cho học sinh. |
| CampaignRun | ID phiên hành trình, publication ID, chapter/quest hiện tại, revision trạng thái, cờ truyện, lựa chọn, mốc đã mở và thời điểm. Tách dữ liệu nhân vật khỏi kết quả học tập. |
| ActivityAttempt / ObjectiveEvidence | Attempt ID, publication/activity revision, mode, run/quest nếu có, trạng thái, kết quả và lần nộp đầu, thời điểm; evidence ghi tiêu chí, knowledge và nguồn đã ghim, trạng thái chờ chấm nếu cần. Giữ từng lượt riêng. |

Định danh người chơi tối thiểu theo cơ chế truy cập được duyệt sau. Không yêu cầu hồ sơ học sinh đầy đủ. Dữ liệu nguồn riêng và đường dẫn nội bộ chỉ xuất hiện trong kho giáo viên có quyền. Manifest học sinh chỉ mang nội dung được phép chia sẻ và mã tham chiếu an toàn.

## 4. Hai chế độ và trạng thái

```text
Giáo viên → chọn nguồn → duyệt knowledge và mục tiêu
  → thiết kế activity → chơi thử → duyệt activity
  → [tùy chọn] duyệt quest → chapter → campaign
  → xuất bản manifest bất biến
       ├─ Classroom → chọn activity được phép → attempt độc lập → kết quả
       └─ Adventure → mở campaign run → chapter/quest đủ điều kiện
             → chơi activity → ghi attempt → áp dụng binding → chọn nhánh
             → mở quest/chapter tiếp hoặc ending → tiếp tục từ run
```

**Classroom.** Danh mục liệt kê hoạt động đã phát hành và thời lượng dự kiến. Chơi không phụ thuộc điều kiện quest, cờ truyện hay ending. Một lượt có thể được gắn vào campaign cho báo cáo mục tiêu, không tự thay đổi run Adventure. Chơi lại tạo attempt mới. Giáo viên có thể chọn một activity để tổ chức trên lớp mà không cần dựng arc.

**Adventure.** Một run ghim publication và lưu trạng thái sau các điểm quyết định. Quest có thể là chưa mở, sẵn sàng, đang làm, hoàn thành hoặc chờ chấm. Điều kiện dùng biểu thức khai báo có kiểu như hoàn thành quest, cờ lựa chọn hoặc tiêu chí đã duyệt, không thực thi mã tùy ý. Một lựa chọn có điều kiện, hiệu ứng cờ và đích rõ ràng. Nhánh có thể hội tụ, và nhiều ending có thể cùng hợp lệ theo các lựa chọn.

Kiểm tra đồ thị trước xuất bản gồm ID trùng, tham chiếu hỏng, vòng khóa không thể mở, quest/ending không thể tới và nhánh không có đường tiếp tục. Cho phép vòng ôn tập có khai báo và đường thoát. Nếu nhiều ending cùng phù hợp, dùng quy tắc ưu tiên đã duyệt hoặc cho người chơi chọn; luôn có đường dự phòng hợp lệ. Quest chờ chấm không được tự coi là đạt hoặc trượt.

### Kết quả game tác động đến truyện

Activity trả về kết quả có cấu trúc theo revision đã ghim. Bộ điều phối kiểm tra kết quả theo binding đã duyệt trước khi cập nhật run. Điểm lần đầu, hoàn thành sau sửa và kết quả rubric là các tín hiệu riêng. Ví dụ đề xuất cho Unit 6, chưa phải luật đã duyệt

- G1 hoàn thành bốn hồ sơ có thể mở G2. Điểm lần đầu vẫn được giữ để phản hồi, không buộc đạt điểm tối đa mới tiếp tục.
- G2 có thể ghi nhận phương án tham vấn hoặc truyền thông nếu đáp ứng rubric đã duyệt. Hai lựa chọn hợp lý có thể dẫn đến cảnh khác nhau và cùng mở G3.
- G3 có kết quả dẫn đường và bản viết chờ giáo viên chấm. Ending truyện có thể mở sau hoàn thành hoạt động nếu thiết kế cho phép, còn bằng chứng viết vẫn chờ chấm.

Các cảnh, chi phí và hệ quả là suy luận thiết kế. Không coi ending là chứng nhận kiến thức. Khi giáo viên cho mở khóa ngoại lệ, lưu lý do và người thực hiện, giữ nguyên kết quả gốc.

Ví dụ đồ thị minh họa, chưa phải nội dung hoặc thứ tự bắt buộc của Unit 6

```text
Start → Quest A [G1 hoàn thành] → Quest B [G2]
                                  ├─ chọn tham vấn → flag=consult
                                  └─ chọn truyền thông → flag=communicate
                       hai nhánh → Quest C [G3] → Ending A hoặc B theo flag
```

Hai ending mô tả lựa chọn trong truyện và đều có thể hợp lệ. Điều kiện mở Quest C có thể chỉ cần nộp kế hoạch hợp lệ theo rubric. Nếu rubric cần giáo viên chấm, hiển thị trạng thái chờ và áp dụng chính sách mở khóa đã duyệt. Chạy G2 ở Classroom không đặt cờ của run Adventure.

### Hợp đồng kết quả đề xuất

Adapter trả `attemptId`, `activityRevisionId`, `buildDigest`, trạng thái hoàn thành, kết quả theo tiêu chí và tham chiếu knowledge đã ghim. Với Adventure, bộ điều phối gắn `runId`, `questId` và `eventId` theo phiên được cấp. Kiểm tra activity đúng binding, kết quả hợp lệ theo rubric và event chưa xử lý rồi mới thay cờ hoặc mở khóa. Trạng thái nhân vật như vị trí, lựa chọn và vật phẩm chỉ thay đổi theo quy tắc khai báo đã duyệt. Không tin điểm do trình duyệt tự gửi nếu dùng cho đánh giá chính thức.

## 5. Liên kết luật với kiến thức và đánh giá

Mỗi cơ chế quan trọng có binding `mechanicId → objectiveId → knowledgeId@revision → evidenceLink`, kèm tiêu chí đánh giá và loại nguồn. Ví dụ G1 dùng U6-K01 cho phân loại giá trị kết hợp và U6-R04/R05 cho liên kết bằng chứng về nhóm học sinh theo [đặc tả G1](UNIT_06_G1_IMPLEMENTATION_SPEC.md). Đáp án cụ thể vẫn cần giáo viên duyệt. Dẫn nguồn theo knowledge map giữ nhãn rà soát bản đồ, chưa xác minh trực tiếp PDF.

Kiểm tra tự động đề xuất gồm tồn tại ID, revision, locator, quyền sử dụng, trạng thái duyệt và các bộ đáp án hợp lệ. So khớp ID chỉ chứng minh liên kết tồn tại. Giáo viên kiểm tra nghĩa của thẻ, tính hợp lý của đáp án và chấp nhận nhiều đáp án khi phù hợp. Nội dung thiếu nguồn, thiếu audio hoặc chưa duyệt không được xuất bản như kiến thức đã xác nhận.

Evidence ở cấp mục tiêu ghi hành động hoặc rubric nào đã được quan sát và nguồn nào hỗ trợ. Báo cáo có thể hiển thị các lần thử và trạng thái chờ chấm. Quy tắc tổng hợp theo mục tiêu cần được duyệt riêng, không tự chuyển điểm game hoặc cờ truyện thành mức thành thạo.

## 6. Tương thích với Game Package Unit 6

| Hoạt động | Tái sử dụng thiết kế hiện có | Phần bổ sung khi vào Adventure |
|---|---|---|
| G1 — Hồ sơ di sản | Bốn hồ sơ, phản hồi sửa, điểm lần đầu và trạng thái hoàn thành theo đặc tả G1. Có thể phát triển độc lập. | Adapter trả kết quả theo hồ sơ và tín hiệu hoàn thành cho quest. Không thay đáp án theo nhánh truyện. |
| G2 — Hội đồng bảo tồn | Bản kế hoạch, liên kết nguồn, ngân sách giả định và rubric chấp nhận nhiều phương án. | Ánh xạ phương án đã duyệt thành cờ truyện, giữ hệ quả mô phỏng tách khỏi dữ kiện SGK. |
| G3 — Dẫn đường và viết leaflet | Bản đồ hư cấu, lộ trình và bản viết theo rubric. Có thể tổ chức riêng trên lớp. | Ghi kết quả dẫn đường và trạng thái chờ chấm phần viết riêng; không tự chấm văn bản tự do như giáo viên. |

G1–G3 hiện là thiết kế, chưa phải game đã chạy. Các knowledge ID và mục tiêu trong bản đồ Unit 6 được giữ nguyên. Không biến G2 thành một chiến lược duy nhất, không sao chép bản đồ SGK vào package. Classroom có thể dùng ba hoạt động mà không xây dựng bất kỳ RPG nào.

## 7. Rà soát, phiên bản và phát hành

Giáo viên xem nguồn và sửa knowledge ở cấp core, xem rubric và nội dung ở cấp activity, xem điều kiện và hậu quả ở cấp quest, xem đường đi ở cấp chapter, và xem toàn bộ manifest ở cấp campaign. Preview dùng bản nháp tách khỏi bản học sinh. Sửa một phụ thuộc làm các phê duyệt phụ thuộc mất hiệu lực, cần duyệt lại trước khi phát hành.

Mỗi bản phát hành ghim các revision và build digest đã duyệt. Run đang chơi tiếp tục dùng bản đã ghim; bản mới không thay luật giữa lượt. Nếu bản cũ bị thu hồi vì sai nội dung, chặn truy cập theo chính sách và thông báo cho giáo viên. Di chuyển tiến độ sang bản mới cần ánh xạ và quyết định rõ ràng, giữ lịch sử cũ.

Mỗi lần nộp có attempt ID và event ID để chống ghi trùng. Ghi kết quả và cập nhật trạng thái run trong một giao dịch hoặc cơ chế tương đương, kiểm tra revision để phát hiện hai tab ghi đồng thời. Khi mất kết nối giữ trạng thái chưa đồng bộ và báo cho người chơi, không âm thầm áp dụng hai lần. Chính sách lưu cục bộ và đồng bộ cần được quyết định trước khi triển khai.

## 8. Ranh giới tích hợp và bảo mật

Đề xuất một bộ điều phối giáo dục độc lập gồm kho revision và review, danh mục hoạt động, bộ đánh giá điều kiện, kho run/attempt và adapter game. UI giáo viên gọi dịch vụ giáo dục. Player shell mở game đã duyệt qua adapter. Đây là các module mới, không phải chức năng sẵn có của GameHub.

Có hai hướng tích hợp cần so sánh khi chốt D-008

- **Shell bao quanh game độc lập.** Dễ giữ G1–G3 và Classroom, cho phép thay adapter theo game. Cần hợp đồng kết quả, vòng đời và xác thực giữa shell với game.
- **Một runtime RPG tích hợp toàn bộ.** Điều khiển truyện liền mạch hơn nhưng tăng chi phí ghép luật và kiểm thử, dễ gắn chặt nội dung giáo dục vào runtime. Chưa cần cho MVP.

Ưu tiên nghiên cứu shell qua một adapter sau phê duyệt. GameHub hiện kiểm tra thông điệp ready, không có hợp đồng học tập tương đương. Giao thức mới phải kiểm tra origin, source window, phiên, kiểu dữ liệu, revision và chống phát lại. Nếu có server, server xác thực quyền và kiểm tra kết quả theo dữ liệu đã ghim; dữ liệu từ trình duyệt không đủ tin cậy cho đánh giá có hệ quả cao. Không nới sandbox/CSP để truyền dữ liệu.

Nguồn riêng, khóa API và thông tin học sinh không đưa vào bundle công khai, URL, log hoặc thông điệp iframe. Hạn chế dữ liệu lưu, phân quyền giáo viên/người chơi và đặt thời hạn lưu trước khi thu thập. Chế độ tự học có thể dùng định danh tối thiểu hoặc mã truy cập theo thiết kế được duyệt. Lựa chọn lưu cục bộ phù hợp thử nghiệm một máy nhưng khó đồng bộ và kiểm soát truy cập. Lưu phía server hỗ trợ nhiều thiết bị với chi phí vận hành và nghĩa vụ bảo vệ dữ liệu cao hơn. Không mặc định giải pháp nào đã được chọn.

## 9. Lộ trình theo giai đoạn

| Giai đoạn | Phạm vi | Điều kiện nghiệm thu đề xuất |
|---|---|---|
| 0 — Duyệt thiết kế | Chốt phạm vi, nguồn, D-007/D-008 và quyền dữ liệu theo quyết định riêng. | Chủ dự án duyệt hợp đồng và giới hạn; giáo viên kiểm tra nguồn và tiêu chí G1. |
| 1 — Game độc lập | Sau phê duyệt, triển khai G1 theo đặc tả; G2/G3 tiếp tục là thiết kế độc lập. | Đáp án hợp lệ, sửa bài, làm lại và nguồn được kiểm thử; chưa cần campaign hay RPG. |
| 2 — Classroom | Thêm hợp đồng activity/attempt, duyệt revision, manifest và shell chọn hoạt động. | Giáo viên duyệt đúng bản; học sinh chơi độc lập; kết quả không trùng và truy được nguồn. |
| 3 — Adventure tối thiểu | Thêm quest graph, run, điều kiện và cờ đơn giản; thử bằng hoạt động đã duyệt. | Mở khóa, hai nhánh hợp lệ, khôi phục phiên và pending review hoạt động; không sửa kết quả cũ. |
| 4 — Mở rộng truyện | Chỉ khi thử nghiệm chứng minh nhu cầu, bổ sung character state, nhiều ending, công cụ xem đường đi. | Kiểm thử tính tới được, nhánh hội tụ, thu hồi bản và chuyển phiên bản có chủ đích. |
| 5 — Đánh giá mở rộng | Thử trên điện thoại/máy tính, kiểm tra quyền, lưu trữ và khả năng tiếp cận. | Xác nhận thao tác chạm, bàn phím, đọc được nội dung và phục hồi khi lỗi; đánh giá chi phí và quyền riêng tư. |

Không xây LMS toàn diện, quản lý lớp học, bảng xếp hạng, đăng nhập trường học, đồng bộ đa thiết bị hoặc trình biên tập RPG tổng quát trong bước đầu. D-009 vẫn hoãn. Chưa có số đo chi phí hay hiệu năng của campaign. Mỗi giai đoạn cần nhiệm vụ và phê duyệt riêng trước khi viết mã.

## 10. Quyết định cần chủ dự án xem xét

Định hướng ở mục 1 đã được duyệt theo D-010. Các câu hỏi dưới đây cần được quyết định riêng.

1. Khi nào thử Adventure và phạm vi truyện phù hợp sau khi hoạt động độc lập đã được kiểm chứng?
2. Chọn ranh giới tích hợp sau khi xem D-008 và đánh giá adapter. Giữ D-008 Proposed cho đến khi có xác nhận.
3. Chọn xử lý AI và dữ liệu theo D-007, bao gồm quyền gửi tài liệu và lưu nguồn. D-007 vẫn Open.
4. Chọn lưu cục bộ hay server cho pilot, cách xác thực tối thiểu, thời hạn lưu và xử lý xung đột nhiều thiết bị.
5. Xác nhận vai trò duyệt, chính sách thu hồi bản phát hành, điều kiện làm lại và việc mở khóa khi chờ chấm.
6. Xác nhận cách tổng hợp bằng chứng theo mục tiêu và phạm vi ngoại lệ của giáo viên. Không dùng điểm truyện thay cho đánh giá học tập.
7. Xác nhận tiêu chí nghiệm thu cụ thể cho pilot; G1–G3 không cần đợi RPG.

## 11. Rủi ro và điểm chưa xác minh

- Hợp đồng snapshot của từng game và khả năng xuất kết quả cần kiểm thử thực tế; không phải game nào cũng hỗ trợ đầy đủ API.
- Chưa xác minh một giao thức kết quả giáo dục xuyên iframe, lưu trữ bền vững, phân quyền và quy trình duyệt ở cấp campaign trong repo.
- Việc giữ trạng thái qua các bản phát hành cần chính sách thu hồi và chuyển phiên bản. Không tự chuyển run sang nội dung mới.
- Chưa kiểm thử trình duyệt, điện thoại, hiệu năng, chi phí hoặc các ràng buộc pháp lý cụ thể trong nhiệm vụ tài liệu này.
- Nguồn Unit 6 chưa được đối chiếu lại với PDF/audio gốc. Giữ trạng thái chờ cho nội dung chưa xác minh.
