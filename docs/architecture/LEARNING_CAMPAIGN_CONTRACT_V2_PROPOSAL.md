> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Đề xuất Learning Campaign Contract v2

**Trạng thái:** thử nghiệm độc lập, chưa được duyệt để tích hợp. D-011 xác nhận các nguyên tắc P1–P3. D-007, D-008 và D-009 vẫn giữ trạng thái trong [DECISIONS](../../DECISIONS.md). Không chọn cơ sở dữ liệu, hệ thống danh tính, nhà cung cấp AI hay mô hình online/offline.

## 1. Phạm vi và bất biến

[P1](../../DECISIONS.md) được thử qua bản ghi bất biến, supersession tường minh và nhật ký chỉ nối thêm. P2 tách lời khai của game, xác minh của thành phần tin cậy và bản chấm của giáo viên. P3 cho phép mở activity Classroom mà không tạo run, arc hoặc quest. Adventure tham chiếu cùng revision activity nhưng giữ phiên và lịch sử riêng.

Thử nghiệm nằm ở [experiments/learning-campaign-contract-v2](../../experiments/learning-campaign-contract-v2/contract.mjs). Các schema 2020-12 là bản đề xuất riêng, không thay thế schema v1. [Báo cáo thực nghiệm](LEARNING_CAMPAIGN_CONTRACT_V2_EXPERIMENT_REPORT.md) nêu kết quả và giới hạn.

## 2. Quan hệ dữ liệu

~~~text
Campaign revision ──→ Arc → Chapter → Quest ──→ Activity revision
        └──────────→ Activity → Objective → Knowledge → Evidence → Source
Content manifest + review heads → Publication snapshot → lifecycle events
Publication → LearningRun → RunEvent[1..N] → RunProjection
                          └→ Attempt → ClaimedReceipt
Classroom session ─────────→ Attempt → ClaimedReceipt
ClaimedReceipt → VerifiedResult (chỉ qua verifier tin cậy)
Attempt + criterion → Assessment[1..N] (chuỗi thay thế)
Attempt đang mở → Checkpoint → RuntimeSnapshot riêng
~~~

ContentNode gồm loại, ref có revision, body và danh sách phụ thuộc có hướng. Manifest chứa loại, ref và hash của từng node cùng danh sách phụ thuộc đã sắp xếp. Hash SHA-256 trên JSON UTF-8 với khóa object sắp theo thứ tự UTF-16, giữ thứ tự mảng. Đây là quy ước thử nghiệm Node, cần test vector đa nền tảng trước khi áp dụng. Hash chứng minh sự tương ứng với dữ liệu đã ghim, không chứng minh nguồn đúng hoặc người gửi đáng tin.

Đồ thị thử chỉ có cạnh phụ thuộc tiến về nội dung, không đưa cạnh cha ngược vào DAG. Khi tích hợp cần bộ biên dịch kiểm tra mọi tham chiếu trong nội dung, gồm prerequisite, choice, rubric, artifact và nguồn. Không cho caller tự khai thiếu dependency. Fixture dùng nội dung tổng hợp, không chứa SGK hoặc tài liệu riêng. Quyền nguồn và xác minh ý nghĩa vẫn cần giáo viên kiểm tra.

## 3. Run và sự kiện

[Schema](../../experiments/learning-campaign-contract-v2/schema-definitions.mjs) định nghĩa LearningRun ghim publication, arc, subjectRef mờ và reducerVersion. RunEvent gồm eventId, requestId, runId, seq, phiên bản, thời điểm, type và payload. Hệ thống có thẩm quyền cấp seq và eventId. Đồng hồ chỉ phục vụ hiển thị. Projection chứa cursor, ending, flags, reservation, attempt đã ghi và checkpoint ref. Projection là dữ liệu dẫn xuất, có thể bỏ và dựng lại.

Các lệnh thử lần lượt tạo RunStarted, AttemptOpened, AttemptRecorded, QuestCompleted, ChoiceApplied, CheckpointLinked và RunClosed. Attempt phải được cấp trước, đúng run, publication, activity, build và quest hiện hành. QuestCompleted cần các attempt completed đã ghi cho mọi activity bắt buộc của quest. Điều này chỉ biểu thị hoàn thành theo lời khai trong thử nghiệm, không chứng minh mastery. Chính sách mở khóa dựa trên bằng chứng đã xác minh hoặc chấm tay cần được duyệt riêng. Choice lấy đích và flags từ nội dung đã ghim. Chọn ending kết thúc run. Thử nghiệm từ chối quay lại quest đã hoàn thành, ôn tập có thể dùng quest mới hoặc run mới.

Lệnh có expectedSeq và requestId. Sau kiểm tra quyền ở biên triển khai, request cũ cùng payload và expectedSeq trả đúng biên nhận cũ; thay đổi payload bị từ chối. Lệnh mới chỉ ghi khi expectedSeq khớp. Replay kiểm tra thứ tự liên tiếp, run và chuyển trạng thái. Bản thử dùng một tiến trình đồng bộ và chỉ thay trạng thái sau khi replay thành công. Kho bền vững phải ghi event, attempt và sổ idempotency nguyên tử với điều kiện so sánh phiên bản. Hai tiến trình cần cơ chế giao dịch hoặc tương đương đã được kiểm chứng.

Resume dựng projection từ nhật ký đáng tin và lấy checkpoint ghim attempt, publication, activity, build, adapter, seed và snapshot version. Snapshot là dữ liệu runtime riêng, không thay thế projection. Khi build hoặc snapshot không tương thích, báo lỗi và giữ lịch sử. Nếu không có replay xác định, yêu cầu lượt mới theo chính sách. Export/import trong spike chỉ dành cho kho tin cậy. Checksum của client không xác thực bản sao lưu.

Classroom mở và ghi attempt độc lập qua sessionId. Không tạo LearningRun Adventure và không làm đổi flags hay cursor Adventure. Hai chế độ dùng cùng content graph và binding nhưng tách lịch sử phiên.

## 4. Duyệt và phát hành

Review có targetType/ref, targetHash, dependencyHash, reviewerRef mờ, decision và supersedesId tùy chọn. Mỗi target revision chỉ có một head. Quyết định tiếp theo phải thay head hiện hành. Revision mới cần review mới. Hash dependency thay đổi đòi hỏi đánh giá lại ngay cả khi body của target không đổi. Trong sản phẩm phải cấp revision mới khi nội dung thay đổi và giữ nguyên revision cũ.

Publication ghim manifest và các approval head tại thời điểm phát hành. Từ chối phát hành nếu thiếu review, review đã bị thay thế hoặc hash khác. Publication và lịch sử review giữ nguyên sau đó. Lifecycle ghi Published và Revoked riêng. Thu hồi không xóa attempt. Khi có publication mới, run cũ vẫn ghim bản cũ.

Chính sách thu hồi phiên đang chạy còn mở. Có thể dừng và giữ lượt chờ xử lý, hoặc cho phiên đã ghim hoàn tất trong điều kiện được duyệt. Phương án đầu giảm tiếp xúc với nội dung lỗi, phương án sau giảm gián đoạn. Bản thử mặc định từ chối thao tác tiếp sau thu hồi, có tùy chọn thử allow_pinned. Đây là hành vi thử nghiệm, cần chủ dự án phê duyệt chính sách, quyền thu hồi và cách thông báo trước khi dùng thật.

## 5. Receipt và ranh giới tin cậy

ClaimedReceipt ghi attempt, publication, activity, package digest, status, score tùy chọn, evidence theo criterion và checkpoint metadata. Adapter kiểm tra identity, build, binding và kiểu dữ liệu. Bản thử nhận điểm và completion như lời khai, kể cả điểm 100. Action tags và snapshot do client cung cấp có thể bị sửa. Digest công khai có thể tính lại và không chứng minh gameplay đã diễn ra.

VerifiedResult là bản ghi riêng, ghim receipt ID và hash, phương pháp, verifierVersion và tham chiếu bằng chứng xác minh. Hàm verifier chỉ được cấp bởi thành phần tin cậy trong thử nghiệm. Nó phải kiểm tra replay xác định hoặc đánh giá ở phía có thẩm quyền và đối chiếu toàn bộ receipt. Test chỉ dùng verifier giả lập để kiểm tra ranh giới, chưa có bộ replay bảo mật. Không có verifier thì giữ claimed. Cần xác minh quyền người gọi và tính toàn vẹn kho ở triển khai thật.

Assessment là bản ghi giáo viên riêng, gắn attempt, objective và criterion. Mỗi bộ khóa có một head, bản sửa phải supersede head. Không sửa receipt, không tạo mastery từ score, completion hoặc action tags. Quy tắc tổng hợp mastery cần rubric và chính sách được duyệt. Bản thử nhận reviewerRef từ caller tin cậy, chưa có xác thực hay phân quyền.

## 6. Tương thích

V1 giữ nguyên. [Hướng dẫn migration](LEARNING_CAMPAIGN_V1_V2_MIGRATION.md) phân biệt nội dung ứng viên và lịch sử legacy. Không dựng sự kiện, head duyệt hoặc kết quả verified từ dữ liệu thiếu bằng chứng. Chưa chọn cách lưu trữ, API, chính sách lưu giữ hoặc tích hợp runtime.
