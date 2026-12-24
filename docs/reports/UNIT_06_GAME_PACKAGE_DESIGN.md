# Thiết kế Game Package — Tiếng Anh 11, Unit 6

## 1. Phạm vi và đề xuất

Nền `8305386e6390ea6ef13cdee2e3c2f37f89fec7a3`, nhánh `docs/ai-learning-game-studio-project-control`. Đây là thiết kế để phản biện, chưa có game, build, nội dung đã duyệt hoặc bản phát hành.

Đề xuất ba game liên tiếp trong một Unit. Game đầu đọc và đối chiếu bằng chứng, game hai lập phương án bảo tồn có đánh đổi, game ba dẫn đường và viết tờ giới thiệu. Cách chia này cho phép đánh giá đọc, ra quyết định và sử dụng tiếng Anh qua các hành động khác nhau. Phát âm, nghe và thảo luận nói thực tế vẫn cần hoạt động giáo viên tổ chức; gói này chưa đo đầy đủ các mục tiêu đó.

Nguồn kiến thức là [bản đồ Unit 6](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md), đặc biệt §2, §3, §4 và §7. Đây là bản rà soát trang lần đầu. PDF/audio gốc không có trong repo và chưa được đối chiếu lại ở nhiệm vụ này. Số trang và ID lấy từ bản đồ. Mọi bối cảnh, nhân vật, tuyến đường, tài nguyên, điểm và hệ quả dưới đây là suy luận thiết kế cần duyệt.

## 2. Hành trình và so sánh

```text
Giáo viên chọn Unit, xem nguồn và duyệt bản nội dung
  → G1 Đọc hồ sơ di sản → lưu bằng chứng và kết quả
  → G2 Lập phương án bảo tồn → lưu kế hoạch và đánh đổi
  → G3 Dẫn đường, viết tờ giới thiệu → giáo viên chấm phần viết
  → Báo cáo Unit theo mục tiêu, cho phép ôn và làm lại
```

| Game | Trọng tâm | Hành động chính | Bằng chứng đánh giá | Nền tảng đề xuất |
|---|---|---|---|---|
| G1 — Hồ sơ di sản | Đọc, phân loại, tìm ý chính và dẫn chứng | Mở hồ sơ, nối phát biểu với đoạn nguồn, giải thích lựa chọn | Cặp phân loại và vị trí bằng chứng trong từng hồ sơ | Ý tưởng kiểm chứng của Investigation; cần luật mới |
| G2 — Hội đồng bảo tồn | Phân biệt vấn đề, đề xuất giải pháp và duy trì hội thoại | Trao đổi với nhóm liên quan, phân bổ nguồn lực, sửa kế hoạch | Chẩn đoán, liên kết nguồn, lựa chọn và lý do | Khung trạng thái của Branching Story; cần thay miền luật |
| G3 — Dẫn đường và viết leaflet | Chỉ đường, dùng ngôn ngữ theo mục đích, viết đề xuất | Dẫn khách trên bản đồ rồi soạn tờ giới thiệu | Lộ trình đã thực hiện và bản viết theo rubric | Mini-game bản đồ mới; dùng runtime và giao diện chơi khi tích hợp |

Mở G2/G3 sau khi hoàn tất phần bắt buộc của game trước, cho giáo viên mở khóa hoặc chơi thử riêng. Cho phép quay lại nguồn và làm lại. Kết quả mỗi lượt được giữ riêng, không ghi đè lịch sử. Không dùng điểm tổng làm bằng chứng duy nhất về năng lực.

## 3. Thiết kế từng game

### G1 — Hồ sơ di sản

**Mục tiêu** Phân biệt giá trị tự nhiên, văn hóa và kết hợp; đọc ba ý tưởng bảo tồn trong bài đọc và tìm đúng đoạn hỗ trợ. Dùng U6-K01–K06, U6-R01–R08. U6-V01–V13 hỗ trợ đọc theo ngữ cảnh, đặc biệt phân biệt historical và historic.

**Vòng chơi** Mở bốn hồ sơ ngắn. Hai hồ sơ yêu cầu xác định loại giá trị từ các dấu hiệu đã cho. Hai hồ sơ còn lại yêu cầu nối một đề xuất với đoạn A, B hoặc C và chỉ ra chi tiết hỗ trợ. Người chơi mở thẻ nguồn, chọn nhãn và vị trí, nhận phản hồi chỉ ra phần còn thiếu rồi sửa. Thẻ về Trang An và Hội An chỉ trình bày theo phạm vi bản đồ, có nhãn theo sách. Bối cảnh hồ sơ là hư cấu.

**Điểm và hoàn thành** Mỗi hồ sơ tối đa 25 điểm, 10 cho phân loại hoặc ý chính và 15 cho liên kết bằng chứng đúng ở lần nộp đầu. Tổng tối đa 100. Sau phản hồi có thể sửa để hoàn thành cả bốn hồ sơ, điểm lần đầu giữ riêng. Hết hồ sơ là hoàn thành, không có thua vĩnh viễn. Lưu ID phát biểu và đoạn được chọn để giáo viên xem lỗi. Đáp án phải được giáo viên kiểm tra theo từng hồ sơ.

**Nguồn và duyệt** Ý tưởng, ví dụ và vị trí đến từ K/R; câu hỏi, thẻ, cách chia hồ sơ, điểm và phản hồi là thiết kế. Không suy diễn tình trạng UNESCO hiện tại từ U6-K02. Giáo viên duyệt phân loại, đoạn hỗ trợ và cách diễn đạt tiếng Anh.

Ví dụ thiết kế cho một hồ sơ, học sinh nối đề xuất lập nhóm với đoạn B (U6-R04–R06, trang in 69/PDF 70), rồi chỉ ra vai trò tham gia của học sinh. Phản hồi yêu cầu đọc lại đoạn nếu chọn đoạn C. Giáo viên xác nhận vị trí trước khi dùng làm đáp án.

### G2 — Hội đồng bảo tồn

**Mục tiêu** Phân biệt áp lực lên môi trường với thiếu hiểu biết về văn hóa, chọn biện pháp phù hợp và giải thích bằng tiếng Anh. Dùng U6-W01–W05, U6-R01–R08, U6-S01–S05, U6-CL01–CL02 và U6-CL05 ở vai trò tham khảo. U6-G01–G02 hỗ trợ mẫu câu có mục đích.

**Vòng chơi** Trong một khu di sản hư cấu, đọc hai tình huống, hỏi ý kiến học sinh hoặc người tổ chức, chọn một số hành động như câu lạc bộ, chiến dịch hoặc hoạt động giáo dục. Chọn đối tượng và giải thích bằng thẻ nguồn. Hệ thống hiển thị tác động giả định lên nhận thức, tham gia cộng đồng và tài nguyên. Người chơi xem lại và chỉnh kế hoạch trước khi trình bày. Đối thoại dùng các lựa chọn giao tiếp có mục đích; phần thuyết trình tự do do giáo viên nhận xét.

**Điểm và hoàn thành** Đề xuất thang 100 gồm hai chẩn đoán 15 điểm mỗi chẩn đoán, hai liên kết bằng chứng 15 điểm mỗi liên kết, 10 điểm cho kế hoạch phù hợp, 15 cho không vượt ngân sách và 15 cho có tham vấn. Các tiêu chí phù hợp và tham vấn cần rubric đã duyệt. Ví dụ ngân sách 10 đơn vị, mỗi hoạt động tốn số đơn vị được công bố; số này chỉ dùng trong mô phỏng. Kết thúc khi đã nộp kế hoạch và đủ hai chẩn đoán có dẫn nguồn, không vượt ngân sách. Nếu chưa đạt, hiển thị vấn đề và cho sửa. Cho phép nhiều phương án đạt yêu cầu, tránh thưởng mặc định cho tăng du lịch hoặc đóng cửa mọi nơi.

**Nguồn và duyệt** W/R/S cung cấp vấn đề, phương pháp và chức năng hội thoại. CL01–CL02 chỉ minh họa huy động đóng góp theo sách, CL05 minh họa giới thiệu qua hoạt động văn hóa. Nhân vật, chi phí, tác động và quy tắc thắng là thiết kế. Giáo viên duyệt các mối liên kết, tính hợp lý của giải pháp và câu nói. Không dùng số tiền phạt hoặc luật hiện hành làm luật chơi.

Ví dụ giả định có áp lực rác thải ở khu tự nhiên và người trẻ ít hiểu giá trị truyền thống. Học sinh liên kết lần lượt với U6-W01–W02 và U6-W03–W04, cân nhắc hoạt động giáo dục hoặc giới thiệu trên mạng xã hội. Chi phí giả định 4 và 3 đơn vị vẫn trong ngân sách 10. Giáo viên duyệt tiêu chí phù hợp và các phương án thay thế. Hệ quả mô phỏng chưa phải số liệu thực tế.

### G3 — Dẫn đường và viết leaflet

**Mục tiêu** Hỏi, chỉ đường và mô tả vị trí bằng tiếng Anh; viết tờ giới thiệu nêu vấn đề và giải pháp có căn cứ. Dùng U6-C01–C04, U6-W01–W05, U6-V01–V05, U6-G01–G02 và U6-S05.

**Vòng chơi** Trên bản đồ hư cấu có các điểm và đường nối, người chơi đọc yêu cầu, đặt hướng đi từng chặng và chọn hoặc viết chỉ dẫn. Hệ thống mô phỏng đường đi, chỉ ra điểm rẽ sai và cho thử lại. Sau ba chặng, người chơi soạn tờ giới thiệu ngắn gồm vấn đề, giải pháp và lý do, gắn ID nguồn đã dùng. Giáo viên xem bản viết và góp ý.

**Điểm và hoàn thành** Ba chặng đúng được 20 điểm mỗi chặng ở lần nộp đầu, tối đa 60. Phần viết do giáo viên chấm bốn tiêu chí 0–2 điểm mỗi tiêu chí rồi nhân 5, tối đa 40. Tiêu chí gồm phân biệt vấn đề và giải pháp, dẫn nguồn, diễn đạt rõ, dùng ngôn ngữ phù hợp. Tổng chỉ có khi được chấm; trước đó hiển thị điểm đường đi và trạng thái chờ. Hoàn thành phần chơi khi đến đủ ba đích và nộp bản viết. Đề xuất đạt mục tiêu khi ba đích đúng, rubric ít nhất 6/8 và không có phát biểu thiếu căn cứ theo giáo viên. Cho nộp lại.

**Nguồn và duyệt** C và W cung cấp chức năng chỉ đường và yêu cầu viết. V/G là mục tiêu ngôn ngữ theo ngữ cảnh. Bản đồ, vị trí, mẫu câu mới, rubric và điểm là thiết kế. Không coi bản đồ hư cấu là bản đồ địa lý thật. Giáo viên duyệt tính hợp lệ của đường đi, cách dùng tiếng Anh và bản viết. Không tự chấm chất lượng ngữ nghĩa bằng khớp từ khóa.

Trên bản đồ thử, hướng bắc và các đường nối được hiển thị rõ. Học sinh hỏi đường, chọn các chặng đi và mô tả vị trí tương đối. Với mỗi tiêu chí phần viết, 0 nghĩa là thiếu hoặc sai, 1 là có nhưng cần sửa, 2 là rõ và phù hợp. Giáo viên có thể yêu cầu sửa bản viết dù điểm đường đi đã đủ.

## 4. Ma trận knowledge ID → game

Khoảng ID gồm cả hai đầu theo [§2 của bản đồ](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md#2-knowledge-inventory). Dấu chính chỉ nội dung được đánh giá; hỗ trợ là ngữ cảnh hoặc tư liệu, chưa mặc định chấm.

| ID Unit 6 | G1 | G2 | G3 | Ghi chú |
|---|---|---|---|---|
| U6-K01, U6-K05, U6-K06 | Chính | Hỗ trợ | — | G1 dùng tiêu chí và ví dụ; xem đặc tả |
| U6-K02–K04 | Hỗ trợ | Hỗ trợ | — | Ví dụ theo sách, không chấm trực tiếp; không cập nhật UNESCO |
| U6-V01–V05 | Hỗ trợ | — | Hỗ trợ | Phân biệt historical và historic |
| U6-V06–V13 | Hỗ trợ | Hỗ trợ | — | Dùng trong thẻ và hội thoại theo ngữ cảnh |
| U6-R01–R03 | Chính | Chính | — | Chiến dịch và đoạn A |
| U6-R04–R05 | Chính | Chính | — | Nhóm học sinh và đoạn B |
| U6-R06 | Hỗ trợ | Chính | — | G1 đọc thêm về sự tham gia, không đủ riêng để chứng minh lập nhóm |
| U6-R07–R08 | Chính | Chính | — | Câu lạc bộ và đoạn C |
| U6-S01–S04 | — | Chính | — | Chọn và giải thích phương pháp |
| U6-S05 | — | Chính | Hỗ trợ | Đối thoại viết; nói thực tế cần giáo viên đánh giá |
| U6-W01–W04 | — | Chính | Chính | Hai nhóm vấn đề và giải pháp |
| U6-W05 | — | Hỗ trợ | Chính | Tờ giới thiệu |
| U6-C01–C04 | — | — | Chính | Chỉ đường trên bản đồ hư cấu |
| U6-CL01–CL02, U6-CL05 | — | Hỗ trợ | — | Ví dụ theo sách, không xác nhận hiện trạng |
| U6-CL03–CL04, U6-CL06 | — | — | — | Không chấm luật/mức phạt; hình minh họa chưa cần |
| U6-G01–G02 | — | Hỗ trợ | Hỗ trợ | Dùng trong lời thoại và bản viết, giáo viên rà soát |
| U6-L01–L04 | — | — | — | Chưa có audio/transcript; không tạo đáp án nghe |
| U6-P01–P03 | — | — | — | Chưa có đo phát âm; hoạt động riêng do giáo viên phụ trách |

Các khoảng trong ma trận là đề xuất phạm vi, chưa phải hồ sơ xác minh từng đáp án. Khi thiết kế chi tiết, mỗi thẻ, luật và tiêu chí chấm phải ghi ID cụ thể. Không nâng nội dung đang chờ thành nội dung đã xác nhận.

## 5. Khả năng tái sử dụng template

| Template | Mã đã đọc và giới hạn | Phần cần làm, chi phí tương đối |
|---|---|---|
| Investigation | [domain.js](../../modes/guided/templates/investigation/rules/domain.js#L9) kiểm tra nguồn log và độ lệch thời gian; [actions/apply](../../modes/guided/templates/investigation/rules/domain.js#L55) mở, nối và kết luận. [Materializer](../../modes/guided/templates/investigation/materialize.mjs#L119) cố định sáu hồ sơ, ba mục tiêu và các chặng. [Test](../../modes/guided/templates/investigation/rules.test.mjs#L27) kiểm tra biên và đối chứng. | G1 có thể học cách mở và nối bằng chứng. Cần thay mô hình đồng hồ, dữ liệu hồ sơ và phép chứng minh bằng đoạn văn; không đổi tên log thành đoạn rồi giữ luật cũ. Chi phí trung bình đến cao. |
| Branching Story | [domain.js](../../modes/guided/templates/branching-story/rules/domain.js#L38) quyết định cảnh; [apply](../../modes/guided/templates/branching-story/rules/domain.js#L107) cập nhật thời gian, niềm tin, độ phủ và quyền; [finish](../../modes/guided/templates/branching-story/rules/domain.js#L87) quyết định kết cục cấp phép. [Materializer](../../modes/guided/templates/branching-story/materialize.mjs#L152) kiểm tra theme và tạo package. [Test](../../modes/guided/templates/branching-story/template.test.mjs#L39) kiểm tra đường đi và đối chứng. | G2 có thể tái dùng mẫu trạng thái, phản hồi và cách kiểm tra nhánh. Cần thay toàn bộ điều kiện cấp phép, kịch bản, mục tiêu và policy. Chi phí cao nếu giữ engine làm nền; chỉ đổi văn bản không đủ. |
| Logic Puzzle | [validateRules](../../modes/guided/templates/logic-puzzle/build-rules.mjs#L24) giới hạn bảng nối dây và kiểm tra nghiệm; [solver](../../modes/guided/templates/logic-puzzle/game/data/solver.mjs#L37) đếm cách nối theo hoán vị. | G3 cần đường đi và hướng, không phải đổi chéo ba dây. Solver không dùng trực tiếp cho bản đồ. Mini-game đồ thị mới có chi phí trung bình, tránh ép cơ chế dây vào bài ngôn ngữ. |

Hai template chính không khai báo contentBinding v1 trong [manifest Investigation](../../modes/guided/templates/investigation/template.json#L55) và [manifest Branching Story](../../modes/guided/templates/branching-story/template.json#L55). Chưa có đường nhận trực tiếp các bản ghi Unit 6 để tạo ba game. Đề xuất thử adapter hoặc game độc lập theo hợp đồng runtime, giữ nguyên upstream. Chi phí là ước lượng tương đối, chưa đo bằng triển khai. Cần kiểm chứng API, giao diện và chi phí trước khi chọn.

## 6. Kiến trúc Game Package đề xuất

```text
UnitRevision ── KnowledgeRevision + EvidenceLink
    │
    ├── GameRevision G1 ── Build G1
    ├── GameRevision G2 ── Build G2
    └── GameRevision G3 ── Build G3
             ↓ kiểm tra + giáo viên duyệt đúng digest
       Publication bất biến của Unit
             ↓
       Player → Attempt từng game → Unit progress
```

### Hợp đồng và lưu trữ mới

| Thực thể đề xuất | Dữ liệu và ràng buộc |
|---|---|
| UnitRevision | ID Unit, phiên bản, thứ tự game, điều kiện mở khóa, mục tiêu và danh sách KnowledgeRevision |
| KnowledgeRevision / EvidenceLink | ID Unit 6 ổn định, source identity, trang in/PDF, mục/đoạn, trạng thái bằng chứng, loại suy luận, digest và trạng thái duyệt |
| GameRevision / Build | ID game trong Unit, mục tiêu, liên kết mechanic → knowledge ID + revision, cấu hình luật, seed, phiên bản adapter, hash build và kết quả kiểm tra |
| Review / Publication | Người có quyền duyệt, thời điểm, lý do, quyết định và digest của nội dung/build; bản phát hành trỏ tới snapshot đã duyệt và có thể thu hồi |
| Attempt / UnitProgress | ID phiên chơi giả danh, publication/build ID, game ID, seed, trạng thái, sự kiện lựa chọn, điểm theo tiêu chí và bản viết nếu được phép; tiến độ suy ra từ các lượt của cùng phiên bản |

Đề xuất kho metadata và revision có giao dịch, kho artifact riêng và kho tài liệu gốc có quyền truy cập riêng. Bản công khai chỉ chứa nội dung được phép phân phối, ID tham chiếu an toàn và build đã duyệt. Không đặt PDF, ảnh sách, khóa API hoặc hồ sơ duyệt trong `game/`. Mapping spike [hiện có](../../education/spikes/unit-06/mapping.mjs#L88) dùng fixture tổng hợp, giữ bảng ID và provenance; chưa nhập bản đồ thật hay xác thực người duyệt.

### Tích hợp và ranh giới

- Có sẵn [loadPackage](../../harness/core/runtime.mjs#L70), [serve](../../harness/core/runtime.mjs#L172), [groundTruth](../../harness/evaluation/suites.mjs#L789) và [kiểm tra nguồn](../../harness/evaluation/rule-sources.mjs#L44). Chúng phục vụ và kiểm tra package theo hợp đồng riêng. Cần adapter tạo rule, replay và nguồn có quyền sử dụng. Khớp quote không chứng minh diễn giải đúng.
- Có [editor workspace](../../harness/cli/lib/editor/workspace.mjs#L71) kiểm tra revision, [save](../../harness/cli/lib/editor/workspace.mjs#L168) và [preview](../../harness/cli/lib/editor/index.mjs#L99) cho workspace. Cần UI giáo viên để sửa knowledge, luật, rubric và duyệt theo danh tính. Sửa tạo revision mới, hủy hiệu lực duyệt của phần bị ảnh hưởng và build liên quan.
- Có [GameHub](../../gamehub/serve.mjs#L101) và [launcher](../../gamehub/play.mjs#L19) phục vụ game ở origin tách biệt, kiểm tra origin/source cho thông điệp sẵn sàng. Cần trang Unit, quyền truy cập theo link hoặc mã lớp có hạn, kiểm soát truy cập và API tiến độ mới. Launcher hiện tại không chứng minh có lưu kết quả học tập của ba game.
- Đề xuất player gửi sự kiện tối thiểu qua kênh được kiểm tra origin, cửa sổ gửi và phiên. Server kiểm tra publication, quyền, thứ tự và chống trùng trước khi lưu. Điểm phía trình duyệt có thể bị sửa, chỉ dùng phản hồi luyện tập; nếu dùng đánh giá chính thức cần xác minh phía server và giáo viên. Không đưa đáp án kín vào client để coi là bảo mật.
- Quy trình duyệt kiểm tra nguồn, trạng thái, rule và test trên build. Giáo viên xem trước, chỉnh sửa, chơi thử rồi duyệt digest. Chỉ publication đã duyệt đúng phiên bản mới được mở cho học sinh. Nếu thay nội dung hoặc build, phải kiểm tra và duyệt lại. Các bước này cần phát triển mới.
- Unit sau tái sử dụng mô hình revision, liên kết, tiến độ và vòng duyệt. Mỗi game khai báo mục tiêu, luật, rubric và adapter tương ứng; tránh gắn kiến trúc chung với tiền hoặc di sản.

## 7. Thứ tự triển khai đề xuất

1. Chủ dự án duyệt phạm vi ba game, quyền nguồn và cách đánh giá. Giáo viên xác minh các ID và nguồn; lập ma trận mục tiêu và rubric chi tiết. Giữ D-007, D-008 chưa chốt.
2. Thử dữ liệu và adapter ngoại vi cho G1 với fixture tổng hợp, kiểm tra liên kết và tính ổn định ID. Nghiệm thu bằng test ánh xạ, hai phương án sai và một đường giải thích được giáo viên kiểm tra.
3. Làm một bản chơi G1 độc lập sau phê duyệt. Kiểm thử replay, nguồn, giao diện chạm và khả năng đọc trên điện thoại/máy tính. Kiểm tra an toàn đường dẫn Windows trước khi dựa vào source checker.
4. Làm G2 sau khi G1 đạt. Kiểm tra nhiều phương án hợp lệ, ngân sách, nhánh hội thoại và liên kết bằng chứng. Đánh giá riêng độ phù hợp của khung Branching Story.
5. Làm G3 và rubric. Kiểm tra đường đi, sửa lại và quy trình giáo viên chấm bản viết. Kiểm tra kết quả chờ chấm không bị báo hoàn tất đánh giá.
6. Ghép trang Unit, lưu lượt chơi và duyệt snapshot. Kiểm tra quyền truy cập, thu hồi, đổi revision, không lộ nguồn riêng và phục hồi tiến độ. Chỉ phát hành sau khi chủ dự án cho phép.

## 8. Rủi ro và quyết định còn mở

- D-007 vẫn Open, D-008 vẫn Proposed. Cần xác nhận xử lý dữ liệu, nhà cung cấp AI, định dạng và template. Thiết kế này không chốt nhà cung cấp hoặc phạm vi toàn MVP.
- Chưa xác minh PDF/audio, phát âm, thực hành nói hay chất lượng giáo dục qua lớp học. Không tạo transcript hoặc đáp án nghe. Thông tin UNESCO và pháp luật chỉ được dùng theo sách, muốn cập nhật phải có nguồn riêng được duyệt.
- Bản quyền và quyền riêng tư cần được xử lý trước khi chia sẻ. Cần quyết định nơi lưu bản viết, thời hạn giữ, cách xóa và cơ chế truy cập học sinh. D-009 vẫn hoãn tài khoản và phân tích toàn diện.
- Chi phí của việc thay miền template, hỗ trợ tiếng Anh và UI điện thoại chưa đo. Bản mẫu hiện có dùng các locale riêng của template. Cần thử thiết bị thật và kiểm tra khả năng tiếp cận.
- [Điều tra Windows](WINDOWS_RULE_SOURCES_INVESTIGATION.md) ghi nhận lỗi so sánh đường dẫn và symlink. Chưa sửa core; Linux/macOS chưa kiểm tra.

## 9. Kiểm tra đã chạy

- `git fetch origin` thành công, `git rev-list --left-right --count HEAD...origin/docs/ai-learning-game-studio-project-control` trả 0 và 0 trước khi viết.
- `node --test modes/guided/templates/branching-story/template.test.mjs modes/guided/templates/investigation/rules.test.mjs modes/guided/templates/logic-puzzle/rules.test.mjs` trả mã 1, 25 đạt và 1 thất bại trên 26. Test Logic Puzzle tạo symlink bị Windows/sandbox từ chối EPERM. Các test template này kiểm tra game gốc, chưa kiểm tra thiết kế đề xuất.
- Kiểm tra bằng PowerShell 37 liên kết tương đối trong ba tài liệu, 0 đích thiếu. Kiểm tra bằng Node đối chiếu khoảng ID trong ma trận với bản đồ, 56 ID được liệt kê, 0 thiếu và 0 lạ. Các ID đánh dấu không dùng vẫn được tính là đã liệt kê.
- `git diff --check` không báo lỗi. Kiểm tra lại bằng `git diff --cached --check` sau khi stage báo cáo vì thư mục docs bị Git ignore mặc định. Chưa chạy browser hay build game.

## 10. Phản biện và điều chỉnh thiết kế

### G1

Giữ bốn hồ sơ và 100 điểm. [Đặc tả G1](UNIT_06_G1_IMPLEMENTATION_SPEC.md) xác định tập đáp án, bằng chứng và điểm lần đầu. H3 đối chiếu A/B, H4 dùng C. R06 chỉ hỗ trợ lý do tham gia. Các ví dụ chưa được đối chiếu trực tiếp với PDF hoặc duyệt bởi giáo viên. Lựa chọn tích hợp vẫn chờ D-008.

### G2

Mỗi tình huống cần hai phần rõ ràng. Vấn đề và phương pháp liên hệ W/R/S theo bản đồ. Chi phí, điểm tác động và phản ứng nhân vật là mô phỏng do thiết kế, cần nhãn riêng. Ví dụ chiến dịch và nhóm học sinh có thể cùng phù hợp với thiếu hiểu biết văn hóa nếu nêu đúng đối tượng và lý do. Không coi điểm tác động mô phỏng là hiệu quả đã chứng minh ngoài đời.

Giữ thang 100 của §3. Mỗi chẩn đoán 15 điểm khi phân biệt đúng vấn đề trong tình huống, mỗi liên kết 15 khi nguồn hỗ trợ lý do. Kế hoạch được 10 khi giải thích được mối liên hệ giữa vấn đề, đối tượng và biện pháp. Ngân sách 15 khi tổng chi phí không vượt giới hạn đã công bố. Tham vấn 15 khi có phản hồi của nhóm liên quan và kế hoạch ghi cách xử lý phản hồi đó. Giáo viên duyệt các điều kiện và nhiều tổ hợp hợp lệ. Phương án mới chưa có trong tập được chuyển sang giáo viên xem xét, chưa bị kết luận sai chỉ vì khác mẫu. Hệ thống phản hồi điều kiện thiếu và cho sửa; không đặt một chiến lược tối ưu duy nhất.

### G3

Bản đồ hư cấu phù hợp để luyện hỏi đường, di chuyển và mô tả tương đối theo U6-C01–C04 khi có hướng bắc, điểm mốc và đường nối rõ. Tạo sơ đồ và tên địa điểm mới. Địa danh trong sách chỉ dùng như tham chiếu văn bản ngắn khi cần, có nhãn theo sách. Không sao chép hình, tọa độ hay bố cục bản đồ SGK. Chấp nhận mọi đường hợp lệ đến đúng đích theo hướng dẫn, trừ khi yêu cầu nói rõ cần đường ngắn nhất và quy tắc tính đã công bố.

Rubric phần viết giữ bốn tiêu chí, mỗi tiêu chí 0–2. Giáo viên chấm và ghi nhận xét, cho nộp lại.

| Tiêu chí | 0 | 1 | 2 |
|---|---|---|---|
| Vấn đề và giải pháp | Thiếu hoặc không liên quan | Có cả hai nhưng liên hệ còn yếu | Vấn đề và giải pháp liên hệ rõ theo nguồn |
| Dẫn nguồn | Thiếu hoặc sai nguồn | Có ID nhưng chưa hỗ trợ đủ | ID và ý được dẫn phù hợp |
| Diễn đạt | Khó hiểu hoặc thiếu ý chính | Hiểu được một phần, cần sửa | Tờ giới thiệu rõ và có trình tự |
| Tiếng Anh | Lỗi làm cản trở ý nghĩa | Có lỗi nhưng hiểu được | Ngôn ngữ phù hợp mục đích và rõ nghĩa |

Tổng rubric nhân 5 thành tối đa 40. Chờ chấm thì chưa có tổng cuối. Đạt mục tiêu khi hoàn thành ba đích, rubric từ 6/8 và không còn phát biểu thiếu căn cứ theo giáo viên. Ngôn ngữ nói và phát âm cần đánh giá riêng.

### Đối chiếu mục tiêu học tập Unit 6

Theo [bản đồ §3](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md#3-consolidated-learning-outcomes), đánh giá trực tiếp chỉ áp dụng cho phần có bằng chứng quan sát được trong game.

| Mục tiêu | Trực tiếp | Hỗ trợ | Phần chưa bao phủ và hoạt động giáo viên |
|---|---|---|---|
| 1. Ngữ điệu lên/xuống | — | — | Chưa đo; giáo viên tổ chức nghe và nói theo câu, danh sách |
| 2. Từ và cụm từ di sản | — | G1 thẻ, G2 hội thoại, G3 bản viết | Giáo viên kiểm tra dùng từ trong câu mới |
| 3. Mệnh đề nguyên mẫu có to | — | G2, G3 qua ngữ cảnh | Giáo viên yêu cầu tạo câu và nhận xét riêng |
| 4. Đọc ý chính và chi tiết | G1 nối ý với đoạn | G2 dùng bằng chứng | Giáo viên bổ sung bài đọc độc lập nếu cần |
| 5. Thảo luận bảo tồn, duy trì hội thoại | G2 đánh giá lựa chọn hội thoại viết | G1 đọc ý, G3 dùng lời thoại | Nói thực tế chưa đo; tổ chức thảo luận cặp |
| 6. Nghe bài nói về Tràng An | — | — | Chưa bao phủ do thiếu audio; dùng nguồn chính thức khi có |
| 7. Viết leaflet | G3 qua rubric giáo viên | G2 lập kế hoạch | Bổ sung bản viết về Tràng An theo đề sách nếu cần |
| 8. Hỏi và chỉ đường | G3 trên bản đồ hư cấu | — | Giáo viên tổ chức trao đổi nói để đo khả năng nói |
| 9. Tìm hiểu sáng kiến bảo tồn | — | G2 ví dụ theo sách | Giáo viên cho so sánh các ví dụ văn hóa, kiểm tra riêng |
| 10. Đề xuất và trình bày kế hoạch nhóm | G2 kế hoạch cá nhân | G1 bằng chứng, G3 bản viết | Trình bày và phối hợp nhóm cần hoạt động giáo viên |

Ma trận mục tiêu ghi phạm vi dự kiến, chưa chứng minh hiệu quả học tập. Sau phản biện cần xác nhận nội dung và tiêu chí với giáo viên trước khi lập trình.
