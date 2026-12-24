> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Learning Campaign Contract Refinement Review

## 1. Kết luận và phạm vi

Nền khảo sát là `f24778e44ea7f7140f1714fdfeb7d796b22f77e8` trên nhánh `docs/ai-learning-game-studio-project-control`. D-010 Confirmed, D-007 Open, D-008 Proposed và D-009 Deferred. Tất cả thay đổi dưới đây là **đề xuất**, chưa sửa schema chính thức hoặc runtime.

Hợp đồng v1 phù hợp làm định dạng trao đổi nội dung và thử nghiệm trong bộ nhớ. Nó chưa đủ để tái dựng hành trình sau khi khởi động lại, xác định hiệu lực duyệt theo thời gian, hoặc xác minh kết quả từ trình duyệt. Nên làm rõ các hợp đồng này trước khi tích hợp một package thật. Classroom vẫn mở activity độc lập và không cần StoryArc.

Đọc [Data Contract](LEARNING_CAMPAIGN_DATA_CONTRACT.md), [Classroom Integration](CLASSROOM_MODE_INTEGRATION.md), [schema](learning-campaign.schema.json), [fixture](learning-campaign.fixture.json), [báo cáo spike](LEARNING_CAMPAIGN_CONTRACT_SPIKE_REPORT.md) và [mã spike](../../experiments/learning-campaign-contract-spike/README.md). Các vị trí sau dùng đường dẫn tương đối từ báo cáo.

## 2. Hiện trạng và phát hiện đã kiểm tra

| Phát hiện | Bằng chứng | Phạm vi kết luận |
|---|---|---|
| F1. Progress thiếu arc, cursor, ending, chủ phiên và lịch sử chuyển trạng thái. | [schema progress](learning-campaign.schema.json#L995), [open](../../experiments/learning-campaign-contract-spike/memory-campaign.mjs#L50), [choose](../../experiments/learning-campaign-contract-spike/memory-campaign.mjs#L145) | Spike giữ cursor/ending ở `#sessions`; `#choices` chỉ giữ hash và kết quả trong RAM. Không có chuỗi sự kiện để tái dựng sau restart. |
| F2. Có thể khai báo quest hoàn thành mà không có attempt. | [Kiểm tra progress](../../experiments/learning-campaign-contract-spike/contract.mjs#L153) chỉ kiểm tra ref tồn tại. | Thử bỏ attempts và attemptIds của fixture, giữ completedQuestRefs. `validateBundle` vẫn chấp nhận. Luồng submit trong spike tự tính completion, nhưng đường nhập bundle chưa chứng minh bất biến đó. |
| F3. Duyệt không có quan hệ thay thế hoặc thu hồi. | [review/publication](learning-campaign.schema.json#L775), [chọn review](../../experiments/learning-campaign-contract-spike/contract.mjs#L126) | Thêm review từ chối mới nhưng không đưa vào reviewIds của publication vẫn được chấp nhận. T21 chỉ kiểm tra review không approved đã được chọn. |
| F4. Hash không bao phủ toàn bộ nội dung nguồn theo byte. | [manifestHash](../../experiments/learning-campaign-contract-spike/contract.mjs#L176), [digest review](../../experiments/learning-campaign-contract-spike/contract.mjs#L119) | Đổi source.contentDigest trong bundle mới, giữ nguyên review và manifest, validator vẫn chấp nhận. Hash của đối tượng chứa ref không tự chứng thực nội dung được tham chiếu. Registry có kiểm tra xung đột cùng ref trong một tiến trình, chưa có neo tin cậy bền vững. |
| F5. Receipt do caller cung cấp chưa có bằng chứng runtime đã chạy. | [submit](../../experiments/learning-campaign-contract-spike/memory-campaign.mjs#L84) | Sau begin, gửi receipt có ID/digest hợp lệ, score 100, status completed và evidence pending dù chưa tạo adapter vẫn được nhận. Trường thừa cũng không bị từ chối ở đường này. T13 chặn demonstrated, chưa chặn điểm hoặc completion giả. |
| F6. Snapshot chỉ có checksum do client tự tính. | [restore](../../experiments/learning-campaign-contract-spike/runtime-adapter.mjs#L40), [kernel restore](../../modes/guided/templates/_shared/ga-kernel.js#L85) | Sửa state thành submitted/observed, sửa tags rồi tính lại checksum làm adapter trả score 100. Kernel gán bản sao snapshot trực tiếp. Đây là thử nghiệm cục bộ, không phải bằng chứng một hệ thống phát hành bị tấn công. |
| F7. Có thể có hai gốc chấm cho cùng tiêu chí. | [assessment](../../experiments/learning-campaign-contract-spike/contract.mjs#L160), [assess](../../experiments/learning-campaign-contract-spike/memory-campaign.mjs#L128) | Thêm assessment ID khác, không supersedesId cho cùng attempt/criterion vào bundle vẫn hợp lệ. API assess trong RAM chặn trường hợp này qua kiểm tra head. |
| F8. Giới hạn kiểm thử cần diễn đạt đúng. | [T01–T21](../../experiments/learning-campaign-contract-spike/contract.test.mjs#L46), [README](../../experiments/learning-campaign-contract-spike/README.md) | T15 chạy kernel trong VM với luật tổng hợp. T16 kiểm tra sai identity và checksum, chưa kiểm tra khôi phục sau restart. T12 dùng learnerId do caller tự đưa vào. T20 giữ phiên cũ trong RAM. T04 kiểm tra chu trình prerequisite và một đường không tới được, chưa chứng minh mọi nhánh không bị mắc kẹt. |
| F9. Trạng thái duyệt nằm trong nội dung được hash. | [knowledge.reviewState](learning-campaign.schema.json#L273), [hash review và kiểm tra approved](../../experiments/learning-campaign-contract-spike/contract.mjs#L118) | Hash toàn bộ bản knowledge. Đổi pending thành approved làm đổi hash, nên không thể dùng review hash của bản pending cho bản đã đổi. Fixture tạo sẵn approved và review giả, chưa kiểm chứng vòng đời thật. |
| F10. Checkpoint và bằng chứng thiếu ngữ cảnh xác minh. | [checkpoint schema](learning-campaign.schema.json#L1039), [adapter tags](../../experiments/learning-campaign-contract-spike/runtime-adapter.mjs#L52) | Schema chỉ có digest, seed và version cho checkpoint; thiếu build và phương pháp xác minh. Adapter gom tag xuất hiện rồi tạo pending, không chứng minh chuỗi thao tác hoặc mastery. |

Các phép thử F2–F7 chạy bằng Node trên fixture trong bộ nhớ. Không sửa fixture, schema hoặc mã spike. `schema-subset.mjs` chỉ hỗ trợ keyword đang dùng, không phải validator 2020-12 tổng quát. `contract.mjs` kiểm tra review được chọn, chưa chọn review hiệu lực từ lịch sử. `fixtures.mjs` tạo digest và phê duyệt giả cho Unit 6, chưa xác minh tài liệu gốc hoặc package thật.

## 3. A — Run & Event Contract đề xuất

### 3.1 Ranh giới dữ liệu

```text
Publication bất biến → CampaignRevision → Arc / Chapter / Quest / ActivityRevision
LearningRun (ghim publication + arc) → RunEvent[1..N] → RunProjection
                                    → ActivityAttempt bất biến → Assessment history
                                    → CheckpointRef → RuntimeSnapshot riêng
Classroom session → ActivityAttempt       (không có arc hoặc quest)
```

| Đề xuất | Vấn đề, lựa chọn và đánh đổi |
|---|---|
| R1. Run riêng | Run có runId, subjectRef mờ, publicationId, arcRef, contractVersion, createdAt. Projection có sequence, currentQuestRef hoặc null, endingId hoặc null, quest states, flags và checkpoint refs. Chọn run ghim publication để tránh đổi luật giữa lượt. Chủ thể và quyền truy cập do chính sách sau này xác định. Projection có thể dựng lại, cần lưu event và kiểm thử reducer. V1 progress thiếu cursor và arc nên dùng envelope v2 hoặc sidecar có version, chưa đổi schema. Giữ v1 cho nội dung và Classroom; thiếu phần này có thể khôi phục sai nhánh. |
| R2. Nhật ký append-only | Mỗi event có eventId, runId, seq tăng liên tiếp do hệ thống có thẩm quyền cấp, type, payload, requestId, expectedSeq của lệnh, thời điểm ghi và phiên bản reducer. Sự kiện gồm RunStarted, AttemptRecorded, QuestCompleted, ChoiceApplied, EndingReached, CheckpointLinked và RunClosed. Phương án này cho replay và kiểm toán, đổi lại phải quản lý thứ tự và nâng phiên bản reducer. Không suy ra thứ tự bằng đồng hồ. Lịch sử v1 không có event đầy đủ, không tự dựng lựa chọn đã mất. |
| R3. Ghi có điều kiện | Kiểm tra quyền trước khi tra requestId. Cùng requestId và cùng payload trả biên nhận cũ, khác payload báo xung đột. Lệnh mới cần expectedSeq bằng seq hiện tại. Ghi event, attempt liên quan và projection nguyên tử hoặc có cơ chế phục hồi tương đương. Cần điều phối đồng thời; chỉ khóa trong RAM không đủ nhiều thiết bị. Không ghi một phần khi thất bại. |
| R4. Checkpoint riêng | Checkpoint ghim run/attempt, publication, activity revision, package digest, adapter và snapshot version, seed, digest, vị trí event đã xác nhận và tham chiếu dữ liệu snapshot. Lưu riêng dữ liệu runtime theo quyền và chính sách lưu giữ. Resume đọc publication đã ghim, replay event đến seq, kiểm tra projection, rồi phục hồi snapshot tương thích của attempt đang mở. Snapshot hỏng hoặc build thiếu thì báo rõ, giữ lịch sử và cho lượt mới theo chính sách. Lưu snapshot nhanh hơn replay toàn bộ thao tác game nhưng không chứng minh kết quả; v1 checkpoint thiếu ngữ cảnh và không tự đủ để resume. |

### 3.2 Chuyển trạng thái

Run bắt đầu ở entryQuestRef của arc đã ghim. Khi nhận kết quả hợp lệ, chỉ ghi attempt mới. Quy tắc quest xác định rõ activity bắt buộc, điều kiện hoàn thành và trường hợp chờ chấm. QuestCompleted chỉ được ghi khi mọi điều kiện thỏa mãn và trỏ tới các attempt tương ứng trong chính run. Điểm không tự suy thành mastery. ChoiceApplied ghi quest, choiceId, target và thay đổi flags theo luật nội dung đã ghim. Kiểm tra prerequisite trước khi chuyển. EndingReached chỉ hợp lệ tại đích ending của arc đó. Từ chối sự kiện không hợp trạng thái, tham chiếu chéo run hoặc publication khác.

Chính sách mở khóa khi chờ chấm và cho phép quay lại quest cần được mô tả trong revision nội dung. Khi chấm sau, thêm Assessment và sự kiện tham chiếu kết quả nếu nó ảnh hưởng mở khóa. Không sửa attempt đã ghi. Đề xuất MVP không quay lại cùng quest instance, ôn tập tạo instance hoặc lượt mới. Nếu cho vòng lặp, cần questInstanceId và quy tắc cho từng vòng. Không thể dùng mỗi questRef để đếm các lần hoàn thành.

Classroom dùng session và attempt riêng, không khởi tạo run Adventure. Có thể tổng hợp báo cáo mục tiêu theo chính sách được duyệt. Kết quả Classroom không tự mở quest của Adventure. Nguồn chuẩn là lịch sử đã xác nhận và projection của đúng phiên, không phải `state()` của game.

Một run chọn một arc khi bắt đầu. `RunStarted` ghim arc và publication, `AttemptRecorded` trỏ tới attempt bất biến, `QuestCompleted` trỏ tới các attempt đã xác nhận, `ChoiceApplied` ghi lựa chọn và đích đã kiểm tra, `EndingReached` ghi ending trong arc. `CheckpointLinked` chỉ trỏ tới snapshot riêng, `RunClosed` kết thúc phiên. Có thể gộp nhiều event do một lệnh trong cùng giao dịch. Seq là thứ tự trong run, còn requestId định danh lệnh và có thể sinh nhiều eventId. Projection lưu lastSeq và có thể dựng lại.

Khóa chống trùng đề xuất là runId và requestId, kèm hash payload chuẩn hóa. Lệnh đã nhận cùng payload trả biên nhận cũ sau kiểm tra quyền. Lệnh trùng khóa nhưng khác payload bị từ chối. Nếu ghi dở, không công bố projection mới. Khi resume, chỉ nhận checkpoint của attempt đang mở và không áp dụng lại event đã xác nhận. Nếu mất snapshot, chỉ replay thao tác khi package hỗ trợ tính xác định, nếu không thì yêu cầu lượt mới.

Ví dụ minh họa, chưa là schema chính thức

```json
{
  "eventId": "event-8",
  "requestId": "request-8",
  "runId": "run-a",
  "seq": 8,
  "contractVersion": "2-proposal",
  "reducerVersion": "1",
  "recordedAt": "2026-01-01T00:00:00Z",
  "type": "ChoiceApplied",
  "payload": {
    "questRef": "quest-a@r1",
    "choiceId": "review",
    "targetQuestRef": "quest-b@r1",
    "setFlags": { "route": "review" }
  }
}
```

Lệnh gửi vào còn có expectedSeq. Hệ thống xác nhận tự tạo event và seq, không tin seq hoặc setFlags do client gửi. Khi nhận lại lệnh cũ, so hash payload của lệnh đã ghi trước khi kiểm tra expectedSeq hiện tại. Hai lệnh mới cùng expectedSeq chỉ một lệnh được ghi. Replay dùng reducer theo phiên bản và dữ liệu event đã ghi, không gọi AI hoặc game lại.

## 4. B — Review & Publication Lifecycle đề xuất

| Đề xuất | Vấn đề, lựa chọn và đánh đổi |
|---|---|
| P1. Review bất biến có chuỗi | Mỗi Review có reviewId, targetType/ref, targetHash, dependencyManifestHash, decision, reviewerRef mờ, recordedAt, supersedesId tùy chọn và lý do. Chỉ một head hợp lệ cho cùng phạm vi và revision. approved, changes_requested và rejected đều là quyết định. Chọn supersession tường minh thay vì mới nhất theo timestamp để tránh lệch đồng hồ. Cần kiểm tra quyền và chống fork. V1 review thiếu supersedes và hash phụ thuộc, cần bản mới; dùng v1 như thể đã có head có thể phát hành từ quyết định lỗi thời. |
| P2. Duyệt đúng snapshot | Bản nháp sửa tạo revision mới. Duyệt lại khi nội dung, rubric, source revision, binding hoặc package digest thay đổi. Tính dependency manifest từ toàn bộ closure đã ghim, gồm hash của nguồn và artifact; mỗi review xác nhận đúng phạm vi và hash đó. Duyệt riêng cấp con có thể giữ khi dependency của nó không đổi, nhưng campaign phải xác nhận manifest mới. Hash closure tăng chi phí theo dõi phụ thuộc, giúp tránh thay nội dung sau khi duyệt. V1 chỉ có ref và hash nông. |
| P3. Publication bất biến, trạng thái riêng | Publication ghim campaign revision, manifest hash, các review head được chấp nhận và artifact. ReleasePublished và ReleaseRevoked ghi sự kiện vòng đời riêng có lý do và phạm vi. Thu hồi không xóa manifest, review hay attempt cũ. Cần kiểm tra trạng thái khả dụng ở điểm mở và khi ghi kết quả. Tách trạng thái giúp bảo toàn kiểm toán, thêm yêu cầu đồng bộ. V1 publication chưa có lifecycle. |
| P4. Phiên cũ ghim bản cũ | Có bản mới thì phiên đang chơi tiếp tục bản đã ghim nếu còn được phép. Phiên mới mặc định dùng bản được chọn theo chính sách. Không chuyển tự động. Nếu thu hồi vì lỗi nội dung hoặc an toàn, đề xuất chặn mở mới và resume, giữ lịch sử, xử lý lượt đang mở theo chính sách đã duyệt. Có thể cho chuyển phiên có ánh xạ riêng và ghi sự kiện, không ghi đè attempt. Giữ bản cũ cần chi phí lưu và chính sách xóa dữ liệu. |

Luồng duyệt đề xuất

```text
Draft r1 → review approved → đủ review cho closure → Publication p1
        → changes_requested / rejected → sửa r2 → review mới → Publication p2
Review r1 bị thay thế → head mới có hiệu lực cho phát hành tiếp
Publication p1 → revoked (lý do, thời điểm) → chặn theo chính sách thu hồi
Lịch sử p1, review và attempt vẫn giữ theo chính sách lưu giữ
```

Quyết định từ chối hoặc yêu cầu sửa không được coi là approved. Review cũ cho revision khác không được dùng cho bản mới. Nếu thay thế một approval của bản đã phát hành, chặn phát hành tiếp và đánh giá việc thu hồi publication liên quan theo quy tắc đã xác nhận. Không ngầm xóa kết quả đã ghi. Cần chủ dự án quyết định ai có quyền thay thế/thu hồi, khi nào dừng phiên đang chạy và thông báo cho ai. `reviewerRef` là tham chiếu mờ, chưa chọn hệ thống định danh hoặc phân quyền.

Đề xuất tách trạng thái hiển thị duyệt khỏi payload nội dung bất biến khi tính hash. Review tham chiếu hash nội dung và closure, không tự sửa payload đã duyệt. Với v1, giữ nguyên `reviewState` và hash gốc, đánh dấu cần xác nhận lại khi chuyển đổi. Khi head approval bị thay thế, release mới phải dùng head mới. Publication đã phát hành giữ bản chụp review đã dùng, còn quyết định đình chỉ hoặc thu hồi được ghi riêng theo chính sách. Trường hợp lỗi an toàn cần cơ chế chặn khẩn được chủ dự án phê duyệt.

Một head là đề xuất cho mỗi phạm vi duyệt đã định nghĩa. Nếu cần nhiều người duyệt, phải chốt chính sách tổng hợp và tách phạm vi trước khi triển khai. Khi thu hồi trong lúc học sinh đang nộp bài, đề xuất giữ receipt ở trạng thái chờ xử lý hoặc từ chối theo chính sách đã duyệt, ghi lý do và giữ nguyên attempt trước đó. Không âm thầm tính điểm hay xóa lịch sử.

## 5. C — Runtime Receipt & Trust Boundary

| Lớp | Dữ liệu và kiểm tra |
|---|---|
| Game cung cấp | `state/status`, legal actions, action tags, phase, snapshot, score nếu game có. [Game API](../../harness/core/schemas/game-api.md#L10) mô tả API v1 tùy chọn. Đây là dữ liệu quan sát từ client. `progress()` là heuristic, không phải mastery. |
| Adapter kiểm tra | Xác nhận API/version và khả năng package, ánh xạ tag với binding và rubric đúng revision, kiểm tra trạng thái kết thúc, kiểu dữ liệu, giới hạn kích thước và snapshot version. Gắn attemptId, activityRef, publicationId và digest từ phiên đã cấp, không lấy tùy ý từ game. Tag chỉ là tín hiệu. |
| Hệ thống có thẩm quyền xác nhận | Quyền dùng phiên, attempt đã cấp và chưa hoàn tất, publication còn cho phép, package digest thực, expectedSeq, chống trùng, binding và rubric. Chỉ chấp nhận kết quả tự động ở mức tin cậy đã kiểm chứng. Có thể dùng replay xác định với seed và action log ở môi trường tin cậy nếu game hỗ trợ; kiểm tra tính hợp lệ từng bước. Không có replay thì chỉ ghi kết quả tự khai với nhãn phù hợp. |
| Giáo viên đánh giá | Bản viết, giải thích tự do, ý nghĩa bằng chứng, trường hợp rubric chưa xác định. Lưu Assessment riêng tham chiếu attempt và criterion, cho phép sửa bằng supersedesId. Không đổi điểm game hoặc attempt gốc thành kết quả chấm mới. |

### 5.1 Các phương án

**Bản thử tự học.** Nhận receipt client với nhãn chưa xác minh, không dùng làm điểm chính thức. Đơn giản, có thể hoạt động cục bộ, dễ bị sửa. Giữ dữ liệu tự khai riêng với kết quả đã xác minh. Hợp đồng v1 thiếu trường mức tin cậy và provenance của phương pháp xác minh. Nếu bỏ qua, người dùng có thể hiểu nhầm điểm tự khai là bằng chứng.

**Xác minh bằng replay.** Với game xác định, ghim build, seed, phiên bản luật và log hành động; môi trường tin cậy chạy lại theo legalActions và tính lại kết quả. Tốn tài nguyên, cần kiểm tra tính xác định trên package thực và bảo vệ dữ liệu log. Replay chứng minh hành động hợp luật, chưa chứng minh học sinh tự làm. Không phải game nào hỗ trợ đầy đủ. Có thể cân nhắc khi cần kết quả tự động đáng tin hơn.

**Chấm giáo viên.** Lưu sản phẩm học tập theo quyền truy cập và rubric đã duyệt, giữ pending cho đến khi giáo viên chấm. Tăng thời gian của giáo viên nhưng phù hợp văn bản tự do. Chọn mức đánh giá theo mục tiêu sử dụng, chưa chốt nhà cung cấp hoặc nơi xử lý.

### 5.2 Nguy cơ và giới hạn

- Client sửa score, evidence, status hoặc gắn receipt của activity khác. Kiểm tra ref và khoảng điểm chỉ chứng minh hình dạng. Nonce chống nhầm phiên và replay trùng có thể giảm lỗi, nhưng không chứng minh luật game đã chạy.
- Client sửa snapshot, tags hoặc action log. Hash công khai có thể tính lại, như F6. Nếu cần chống sửa, dùng xác thực bằng khóa do phía tin cậy giữ hoặc lưu checkpoint phía tin cậy. Chữ ký xác nhận dữ liệu do hệ thống ký, chưa chứng minh việc học. Không đưa khóa bí mật vào trình duyệt.
- Origin và source window, nonce, schema và digest cần kiểm tra ở biên iframe. [GameHub](../../gamehub/play.mjs#L66) kiểm tra ready, chưa xác thực learning receipt. Cô lập origin không bảo vệ dữ liệu khỏi chính người chơi kiểm soát client.
- Receipt nên tách `claimed` và `verified` hoặc trạng thái tương đương, có verificationMethod, verifierVersion và dấu vết bằng chứng. Không để client tự đặt verified. Khi xác minh thất bại, từ chối hoặc giữ pending theo chính sách, không tự nâng mức. Snapshot chỉ phục hồi game, không ghi đè campaign hoặc attempt.

### 5.3 Đánh đổi và ảnh hưởng của ranh giới tin cậy

| Vấn đề | Đề xuất và lý do | Đánh đổi, tương thích và rủi ro |
|---|---|---|
| Receipt bị giả | Tách lời khai client khỏi kết quả được hệ thống xác minh, vì kiểm tra ID không chứng minh runtime chạy. Envelope ghim attempt, publication, activity revision, build digest, runtime status, score, evidence và phương pháp xác minh. | Cần chuyển receipt v1 sang nhãn chưa xác minh. Kiểm tra thêm ở biên tăng chi phí. Nếu gộp hai loại, điểm giả có thể trở thành điểm chính thức. |
| Tags và evidence | Dùng binding và rubric đúng revision, kiểm tra tags tại thời điểm action hợp lệ. Chỉ tạo evidence theo tiêu chí đã duyệt và phương pháp tin cậy. | Cần adapter riêng theo game. Tags v1 có thể rỗng hoặc đổi nghĩa, giữ nguyên lịch sử. Thiếu rubric sẽ dẫn tới suy diễn mastery từ điểm. |
| Replay hoặc chấm tay | Ưu tiên replay có điều kiện cho game xác định, còn tiêu chí tự do chờ Assessment. Mức xác minh do hệ thống hoặc giáo viên có quyền ghi. | Replay tốn tài nguyên và không chứng minh danh tính người chơi. Chấm tay tốn công. Game không hỗ trợ replay vẫn có thể tự học với nhãn chưa xác minh. |
| Snapshot và resume | Ghim metadata, kiểm tra tính toàn vẹn bằng kho tin cậy hoặc xác thực phía tin cậy khi cần. Tách snapshot khỏi run event. | Snapshot v1 chỉ có digest và một phần ngữ cảnh, cần envelope mới. Xác thực gây phụ thuộc khóa/kho, lưu thêm dữ liệu nhạy cảm. Hash đơn thuần cho phép sửa rồi tính lại. |
| Iframe | Kiểm tra origin, source, schema, nonce và hạn mức, đối chiếu phiên ở phía nhận. | Thêm giao thức tương thích phiên bản ngoài ready hiện có. Origin isolation giúp cách ly trang nhưng không chứng minh tính đúng của dữ liệu client. |

## 6. Ảnh hưởng schema và tương thích

| Vùng | Đề xuất phiên bản | Tương thích và rủi ro |
|---|---|---|
| Nội dung | Giữ v1 làm đầu vào đọc. Bổ sung manifest closure và quy tắc chuẩn hóa byte/hash có phiên bản. | Cần giữ artifact cũ. Không tự đổi hash v1; nếu thiếu byte thì đánh dấu chưa xác minh. |
| Run/event | Tách schema mới cho run, event envelope và projection. Ghim publication và reducer version. | Không ép progress Classroom có arc. Progress v1 thiếu lịch sử, chỉ nhập như dữ liệu legacy chưa tái dựng được. |
| Review/publication | Thêm supersedes, scope hash, dependency hash và lifecycle events. | Không suy ra hiệu lực lịch sử chỉ từ timestamp. Review legacy cần quy tắc xác nhận lại trước khi phát hành mới. |
| Receipt | Thêm envelope, provenance, trạng thái xác minh và checkpoint binding theo attempt. | Không coi receipt v1 là verified. Adapter v1 cần khai báo khả năng và chuyển đổi rõ ràng. |
| Assessment | Bảo đảm mỗi tiêu chí chỉ có một head, kiểm tra thời điểm và quyền. | Giữ bản ghi cũ, từ chối fork. Rà soát dữ liệu legacy trước khi chọn head. |

Đây là hướng phân phiên bản, chưa sửa [schema v1](learning-campaign.schema.json). Có thể dùng sidecar khi thử nghiệm để giảm ảnh hưởng. Khi chốt hợp đồng mới, cần migration có kiểm tra, giữ bản gốc và từ chối trường hợp không thể chuyển đổi an toàn.

## 7. Kiểm thử cần bổ sung

| Nhóm | Tình huống và kết quả mong đợi |
|---|---|
| Run | Replay sau restart cho cùng projection; nhánh hội tụ, ending, flags và quest nhiều activity; không nhận completion thiếu attempt hoặc khác run. |
| Thứ tự | Trùng ID cùng payload trả biên nhận cũ, khác payload bị từ chối; gap, seq cũ, hai lệnh đồng thời và lỗi giữa giao dịch không tạo trạng thái nửa chừng. |
| Resume | Snapshot sai build, seed, version, attempt hoặc digest bị từ chối; snapshot hợp lệ sau restart khôi phục đúng game và cursor. Không tự chuyển sang bản mới. |
| Review | Approval bị thay thế bởi reject, changes_requested, sửa dependency, review fork hoặc quyền không hợp lệ đều chặn release mới. Review r2 không hợp thức hóa r1. |
| Publication | Phiên cũ tiếp tục khi p2 ra đời; thu hồi p1 áp dụng chính sách đã duyệt; attempt cũ còn nguyên, không tự migrate. |
| Trust | Receipt giả 100 điểm, status giả, tag và snapshot bị sửa rồi tính lại hash không được nâng lên verified. Replay có action bất hợp lệ phải thất bại. |
| Classroom | Activity chạy không có arc; kết quả không đổi run Adventure. Hai chủ phiên không đọc chéo sau khi có cơ chế quyền thực. |
| Assessment | Hai root, fork, vòng supersedes hoặc nhầm criterion bị từ chối. Điểm cao không tự tạo demonstrated. |

## 8. Quyết định và thứ tự thực hiện

**Có thể quyết định về kỹ thuật trong phạm vi đặc tả** gồm định danh ổn định, revision bất biến, kiểm tra ref, sequence và idempotency, tách runtime state, quy tắc replay, kiểm tra hash và fail closed khi thiếu dữ liệu. Cần viết test vector và so sánh migration trước khi triển khai.

Tổng hợp đánh đổi của các đề xuất R/P

| Mã | Lý do chọn | Đánh đổi và tương thích | Rủi ro nếu hoãn |
|---|---|---|---|
| R1 | Run riêng giữ đúng arc và cursor | Thêm envelope, không sửa nội dung v1 | Không biết đang ở nhánh nào |
| R2 | Event bất biến cho phép replay và kiểm toán | Cần giữ reducer cũ, dữ liệu v1 không đủ event | Khôi phục dựa trên suy đoán |
| R3 | Seq và requestId ngăn ghi trùng hoặc tranh chấp | Cần ghi nguyên tử và lưu khóa chống trùng | Mất cập nhật hoặc tính hai lần |
| R4 | Snapshot ghim build giảm chi phí khôi phục | Cần giữ snapshot tương thích và dữ liệu riêng tư | Resume sai build hoặc mất lượt |
| P1 | Supersedes xác định head rõ ràng | Thêm trường và kiểm tra fork, review v1 cần xác nhận lại | Dùng approval đã bị thay thế |
| P2 | Hash closure ràng buộc nội dung thực | Cần manifest mới, không diễn giải lại hash v1 | Nội dung đổi sau duyệt |
| P3 | Lifecycle riêng giữ lịch sử phát hành | Thêm trạng thái khả dụng bên ngoài manifest | Thu hồi làm mất dấu hoặc không chặn được |
| P4 | Ghim bản cũ bảo toàn ý nghĩa attempt | Phải giữ artifact cũ và chính sách chuyển phiên | Luật đổi giữa lượt, kết quả không so được |

**Cần chủ dự án xác nhận** gồm phạm vi định danh và phân quyền, dữ liệu được lưu và thời hạn, tiêu chuẩn nguồn để phát hành, quyền thu hồi và xử lý phiên đang chạy, mức tin cậy của đánh giá, chính sách mở khóa chờ chấm và chi phí replay. Các lựa chọn online/offline và AI vẫn thuộc D-007, phạm vi format/template thuộc D-008, tài khoản/lớp vẫn D-009. D-010 giữ nguyên định hướng.

Thứ tự đề xuất

1. Phản biện các bất biến và lựa chọn chính sách, đặc biệt là thu hồi, resume và mức tin cậy.
2. Đặc tả schema run/event, review/publication và receipt phiên bản mới ở nhánh thử riêng. Tạo fixture dương/âm và quy tắc chuyển đổi v1 có kiểm tra.
3. Bổ sung test replay, trùng lặp, xung đột, nguồn thay đổi và giả mạo. Kiểm tra trên kho thử có khả năng phục hồi theo phạm vi được duyệt.
4. Sau phê duyệt, kiểm chứng adapter với một package cụ thể và browser trong nhiệm vụ riêng. Chỉ tích hợp sản phẩm sau khi đạt tiêu chí và có quyết định vận hành.

## 9. Kiểm tra trong nhiệm vụ này

`node --test experiments/learning-campaign-contract-spike/contract.test.mjs` kiểm tra bộ hiện có. Các phép thử bổ sung F2–F7 dùng Node inline, chỉ đọc và tạo bản sao trong bộ nhớ. Không sửa code spike hoặc schema. `git diff --check` kiểm tra tài liệu được theo dõi. Chưa chạy browser, lưu bền hoặc kiểm thử xác thực thực tế.

Có thể tái hiện sáu phát hiện từ root trong PowerShell bằng khối sau. Kết quả quan sát là ACCEPTED cho cả sáu trường hợp, thể hiện khoảng trống hiện tại.

```powershell
@'
import {baseFixture,readJson,unit6Fixture} from "./experiments/learning-campaign-contract-spike/fixtures.mjs";
import {compileSubset} from "./experiments/learning-campaign-contract-spike/schema-subset.mjs";
import {validateBundle,digest} from "./experiments/learning-campaign-contract-spike/contract.mjs";
import {MemoryCampaign} from "./experiments/learning-campaign-contract-spike/memory-campaign.mjs";
import {loadKernel,createAdapter} from "./experiments/learning-campaign-contract-spike/runtime-adapter.mjs";
const shape=compileSubset(readJson("docs/architecture/learning-campaign.schema.json"));
function probe(name,fn){try{fn();console.log(name,"ACCEPTED")}catch(e){console.log(name,"REJECTED",e.message)}}
probe("F2",()=>{const b=baseFixture();b.attempts=[];b.progress[0].attemptIds=[];b.assessments=[];validateBundle(b,shape)});
probe("F3",()=>{const b=baseFixture();b.reviews.push({...b.reviews[0],id:"later-reject",decision:"rejected",recordedAt:"2026-02-01T00:00:00Z"});validateBundle(b,shape)});
probe("F4",()=>{const b=baseFixture();b.sources[0].contentDigest="0".repeat(64);validateBundle(b,shape)});
probe("F7",()=>{const b=baseFixture();b.assessments.push({...b.assessments[0],id:"second-root"});validateBundle(b,shape)});
probe("F5",()=>{const b=unit6Fixture(),s=new MemoryCampaign(shape);s.register(b);
 s.open({learnerId:"learner",progressId:"p",publicationId:"u6-pub-r1",mode:"classroom"});
 s.begin({learnerId:"learner",progressId:"p",attemptId:"try",activityRef:"u6-g1@r1",revision:1});
 s.submit({learnerId:"learner",revision:1,receipt:{attemptId:"try",activityRef:"u6-g1@r1",
 packageDigest:b.activities[0].packageDigest,status:"completed",score:100,
 evidence:[{objectiveRef:"obj-u6-g1@r1",knowledgeRefs:["U6-K01@r1"],criterionId:"criterion-u6-g1",status:"pending"}],extra:"unexpected"}})});
probe("F6",()=>{const a=createAdapter(loadKernel(),unit6Fixture().activities[0],"try",42);
 const {checksum,...snap}=a.checkpoint();snap.state.submitted=true;snap.state.observed=true;snap.tags=["observe:follow"];
 a.restore({...snap,checksum:digest(snap)});if(a.result().score!==100)throw Error("unexpected score")});
'@ | node --input-type=module
```
