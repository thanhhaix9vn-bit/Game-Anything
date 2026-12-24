# Home Learning — kiến trúc hiện hành

Theo D-012, LearningCampaign là một chủ đề hoặc đơn vị học tập. Học sinh
chơi độc lập trên trình duyệt, có thể tiếp tục và tạo lượt mới. Teacher Review
quản trị nội dung trước phát hành. Không yêu cầu giáo viên xác nhận để học sinh
chơi bản G1 cục bộ. Phát hành có xác thực vẫn chưa được triển khai.

## Mô hình logic

```text
LearningCampaignRevision (subjectId, title, contentLanguage)
  ├─ SourceRevision ─ Locator ─ EvidenceReference
  ├─ KnowledgeItemRevision ─ EvidenceReference
  ├─ LearningObjective ─ KnowledgeItem
  ├─ Skill ─ LearningObjective
  ├─ Mission ─ GameActivityRevision
  │    └─ MechanicBinding ─ KnowledgeItem / Objective / Skill
  │         └─ Hint / Feedback (locale, contentRef)
  └─ ReviewRecord ─ revision + hash ─ Publication

Home session ─ Attempt ─ ordered action events ─ progress projection
                    └─ claimed result ─ separate verification / assessment
```

Đây là mô hình logic đề xuất cho sản phẩm, chưa là API hay schema sản xuất.
ID nội dung ổn định, revision đã duyệt bất biến. Mỗi binding trỏ revision cụ thể.
Thay đổi nội dung hoặc tiêu chí tạo revision mới và cần duyệt lại phần liên quan.
Nhật ký và quyết định cũ không bị ghi đè. Điểm do client báo cáo không xác minh
thành tích. Xác minh và đánh giá của giáo viên là bản ghi riêng.

## Đa môn và ngôn ngữ

- `subjectId` là định danh môn, không quyết định loại câu hỏi hay ngôn ngữ.
- Kiến thức, mục tiêu quan sát được, kỹ năng, nhiệm vụ và cơ chế là các thực thể
  riêng. Cơ chế có thể là khám phá, mô phỏng, xây dựng hoặc giải đố. Adapter
  kiểm tra binding theo cơ chế đã hỗ trợ.
- `interfaceLocale` chọn nhãn và hướng dẫn. `contentLanguage` mô tả ngôn ngữ
  học liệu hoặc từng đoạn nội dung. `feedbackLocale` chọn cách giải thích.
  Không dịch tự động văn bản nguồn, đáp án hoặc ID.
- G1 triển khai ví dụ cụ thể với UI vi/en và nội dung học tiếng Anh. Bộ giải
  quyết nhãn nằm trong `games/heritage-dossier/game/ui-locale.js`. Nội dung
  Unit 6 và luật vẫn là mô-đun riêng. Các môn khác cần nội dung, binding và
  kiểm thử riêng. Chưa có engine sinh game đa môn tự động.

## Ranh giới triển khai

G1 dùng kernel Game-Anything, nhật ký hành động tại localStorage và hướng dẫn
trong sessionStorage. Tiếp tục phát lại hành động cùng fingerprint nội dung.
Lượt Classroom cũ được giữ chỉ đọc; lượt preview cũ có thể tiếp tục như lượt
học tại nhà nếu revision khớp. Lượt mới dùng nhãn home. Dữ liệu tại trình duyệt
có thể bị sửa hoặc xóa, không thay thế hệ thống xác minh tin cậy.

Hợp đồng v1, spike v2 và tài liệu Classroom là hiện vật thử nghiệm trước D-012.
Giữ nguyên schema, fixture và test để đọc lại lịch sử. Không dùng trường
`classroom` làm đường tích hợp sản phẩm mới. Chuyển đổi hợp đồng sản xuất cần
đặc tả phiên bản và kiểm thử migration riêng. Adventure vẫn chưa triển khai.
