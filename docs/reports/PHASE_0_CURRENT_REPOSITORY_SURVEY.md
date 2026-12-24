# Khảo sát kỹ thuật Phase 0 — AI Learning Game Studio

## 1. Mốc khảo sát và kết luận

Khảo sát nhánh `docs/ai-learning-game-studio-project-control`, HEAD `70770a5ac92b8bbd2d06257eaac3eaf3d4954c3d`. Working tree sạch khi bắt đầu. [package.json](../../package.json#L1) khai báo `game-anything` phiên bản `0.1.4`, Node.js `>=20.10.0`. Máy khảo sát chạy Windows và Node `v26.15.0`. So với `main` local tại `a48ec0a`, nhánh này chỉ thêm bốn tài liệu quản lý dự án. Kết quả dựa trên HEAD local, chưa kiểm tra HEAD mới nhất của upstream.

**Kết luận** — Có thể xây Studio dưới dạng mô-đun độc lập quanh Game-Anything. Lõi có runtime, bộ materializer, hợp đồng luật và công cụ kiểm tra nguồn. Chưa tìm thấy dịch vụ tiếp nhận học liệu, tự trích xuất knowledge map từ tài liệu, hay quy trình quản trị dành cho giáo viên. Khả năng build và kiểm tra xuyên suốt trên máy này chưa được chứng minh. Kiểm thử chọn lọc có lỗi môi trường và lỗi truy cập tệp được ghi ở mục 8.

Đã đọc [AGENTS](../../AGENTS.md), [trạng thái](../../PROJECT_STATUS.md), [quyết định](../../DECISIONS.md) và [lộ trình](../../ROADMAP.md). D-001 đến D-006 đã xác nhận, D-007 còn mở, D-008 vẫn đề xuất, D-009 hoãn. Khảo sát này không phê duyệt phạm vi triển khai.

## 2. Kiến trúc hiện tại và luồng thực thi

| Thành phần | Vai trò đã thấy trong mã |
|---|---|
| [CLI](../../harness/cli/ga.mjs#L739) | Điều phối `init`, `start`/`next`, `serve`, `edit`, `verify`, `publish`. Nhánh `edit` tại dòng 1201, `publish` tại 1867, `verify` tại 1969. |
| [Core](../../harness/core/runtime.mjs#L70) | `loadPackage` đọc manifest, knowledge và requirements; [serve](../../harness/core/runtime.mjs#L172) phục vụ package; [launchBrowser](../../harness/core/runtime.mjs#L255) mở trình duyệt. |
| [Schema](../../harness/core/schemas/knowledge.schema.json#L7) | Hợp đồng bảng quy tắc kiến thức; [requirements](../../harness/core/schemas/requirements.schema.json#L110) khai báo `ruleSources`; [Game API](../../harness/core/schemas/game-api.md#L1) mô tả giao diện runtime. |
| [Flow](../../harness/cli/lib/flow.mjs#L1300) | Các giai đoạn tạo và duyệt thiết kế game, bằng chứng, kiểm thử và bàn giao. [newProject](../../harness/cli/lib/flow.mjs#L1528) khởi tạo flow. |
| [Template build](../../modes/guided/templates/build.mjs#L315) | Nạp template/materializer, kiểm tra content binding, tạo tập tệp package. |
| [Source evaluation](../../harness/evaluation/rule-sources.mjs#L44) | Kiểm tra khai báo nguồn, đoạn UTF-8 và hồ sơ duyệt độc lập. |
| [Evaluation](../../harness/evaluation/suites.mjs#L789) | `groundTruth` kiểm tra khai báo nguồn khi áp dụng, chạy bằng chứng quy tắc và so sánh chính sách chơi. |
| [Editor](../../harness/cli/lib/editor/index.mjs#L99) | Server editor loopback cho một workspace, API inspect/save/test-draft; [workspace](../../harness/cli/lib/editor/workspace.mjs#L71) kiểm tra JSON và revision. |
| [GameHub](../../gamehub/serve.mjs#L101) | Khám phá danh mục, kiểm tra admission, phục vụ game trên origin riêng. [Launcher](../../gamehub/play.mjs#L19) tải cấu hình rồi nhúng game. |

Luồng tạo game có sẵn, với điều kiện và nhánh phụ được rút gọn từ mã

```text
Yêu cầu văn bản → CLI / flow (newProject, concept, lựa chọn, art)
  → author/agent đọc nguồn và soạn nội dung theo hướng dẫn ga-domain
  → init / adoptTarget → template build / compileContent (nếu dùng binding)
  → materializer → ga.json + game/ + design/ + requirements.json
  → verify → loadPackage / serve / browser → groundTruth / input / UX ...
  → editor hoặc sửa dữ liệu được hỗ trợ → build và verify lại
  → publish / registry admission → GameHub → launcher → game origin
```

`ga-domain` là hướng dẫn tác nhân, chưa phải một dịch vụ tự đọc sách. [understandIntent](../../harness/cli/lib/discovery/intent.mjs#L69) tách brief và nội dung theo dấu hiệu văn bản. [ga-domain workflow](../../integrations/skills/ga-domain/workflow.md#L5) yêu cầu người thực hiện đọc nguồn và ghi bằng chứng. Không thấy pipeline gọi mô hình ngôn ngữ để đọc PDF rồi tự sinh bản đồ kiến thức.

Đường content binding cụ thể

1. [initGame](../../harness/cli/lib/init.mjs#L441) yêu cầu `--content` đi cùng `--adopt`, template và pack. [adoptTarget](../../harness/cli/lib/init.mjs#L263) yêu cầu ngữ cảnh concept và art route khi dùng `--content`.
2. [compileContent](../../modes/guided/templates/build.mjs#L132) kiểm tra hash cấu trúc, slot, toán tử, đơn vị và tham số. [packageFiles](../../modes/guided/templates/build.mjs#L315) truyền nội dung đã kiểm tra cho materializer.
3. [completeBoundPackage](../../modes/guided/templates/build.mjs#L186) kiểm tra locale, lịch phase và ID quy tắc, ghi `game/data/content-binding.json`. [boundAdoptionProblem](../../harness/cli/lib/init.mjs#L47) kiểm tra biên nhận và digest.
4. [groundTruth](../../harness/evaluation/suites.mjs#L789) gọi [ruleEvidence](../../harness/cli/lib/rule-evidence.mjs#L239); replay trong trình duyệt qua [replayRuleCases](../../harness/cli/lib/rule-evidence.mjs#L91). Kiểm tra nguồn và kiểm tra hành vi có phạm vi riêng.
5. [handoverKnowledge](../../harness/cli/lib/flow.mjs#L995) xem biên nhận duyệt nguồn của build hiện tại. [publish](../../harness/cli/ga.mjs#L1867) có bước kiểm tra trước khi đăng ký. [registry](../../harness/cli/lib/registry.mjs#L795) kiểm tra khai báo nguồn khi phát hành công khai.

Ví dụ [Circuits](../../games/circuits/ga.json#L1) khai báo miền điện học và entry; [rules.js](../../games/circuits/game/rules.js#L97) tính trạng thái điện, [main.js](../../games/circuits/game/main.js#L4) khởi tạo kernel và dựng giao diện. [Ecology](../../games/ecology/game/rules.js#L91) mô phỏng theo mùa, [actions/apply](../../games/ecology/game/rules.js#L149) xử lý lựa chọn. Đây là game đã được tác giả xây dựng, chưa chứng minh khả năng tự sinh từ tài liệu giáo khoa.

## 3. Phân loại A/B/C

A dùng được trong phạm vi hiện có. B có nền tảng cần adapter hoặc mở rộng. C cần xây mới cho Studio. Kết luận về thiếu chức năng dựa trên cây mã và tìm kiếm định dạng tại HEAD, có thể còn mã chưa phát hiện qua tên gọi khác.

| Chức năng | Loại | Bằng chứng và giới hạn |
|---|---|---|
| Nhập PDF, DOCX, PPTX | C | Không tìm thấy parser tương ứng qua tìm kiếm ở mục 8. [intent](../../harness/cli/lib/discovery/intent.mjs#L25) xử lý chuỗi brief. URL PDF trong tài liệu tham khảo không phải parser. |
| Trích xuất văn bản và vị trí trang/slide | C | [inspectSourcePassage](../../harness/evaluation/rule-sources.mjs#L44) đọc dòng UTF-8 đã có. Chưa có ánh xạ tự động về trang, slide, đoạn Word. |
| OCR | C | Chưa tìm thấy engine/adapter OCR tài liệu trong phạm vi tìm kiếm. Các công cụ ảnh trong repo phục vụ game. |
| Knowledge map | B | [knowledge schema](../../harness/core/schemas/knowledge.schema.json#L7) định nghĩa rule, phụ thuộc và phạm vi; cần trích xuất và quản lý revision cho giáo viên. |
| Lưu dẫn nguồn | B | [ruleSources](../../harness/core/schemas/requirements.schema.json#L110) và [inspectSourcePassage](../../harness/evaluation/rule-sources.mjs#L44) hỗ trợ nguồn có phiên bản và trích dẫn theo dòng. Cần lưu nguồn gốc và ánh xạ vị trí. |
| Kiểm tra quy tắc | A | [groundTruth](../../harness/evaluation/suites.mjs#L789), [ruleEvidence](../../harness/cli/lib/rule-evidence.mjs#L239) kiểm tra replay và kết quả; phụ thuộc loại game và bằng chứng được khai báo. |
| Đối chiếu ngữ nghĩa với sách | B | [inspectBuildSourceReview](../../harness/evaluation/rule-sources.mjs#L83) kiểm tra biên nhận và digest, người duyệt cung cấp đánh giá. Không tự chứng minh diễn giải đúng. |
| Đề xuất thể loại | B | [intent](../../harness/cli/lib/discovery/intent.mjs#L69) và [flow concept](../../harness/cli/lib/flow.mjs#L125) hỗ trợ brief và kiểm tra concept. Chưa thấy bộ chọn theo mục tiêu sư phạm, khối lớp và khả năng template. |
| Sinh game từ knowledge có cấu trúc | B | [compileContent](../../modes/guided/templates/build.mjs#L132) và [materializer Card Duel](../../modes/guided/templates/card-duel/build-rules.mjs#L19) hỗ trợ mô hình giới hạn; cần ánh xạ và ngữ cảnh adoption. |
| Giáo viên sửa và duyệt | B | [editor workspace](../../harness/cli/lib/editor/workspace.mjs#L87) kiểm tra dữ liệu, diff và revision; [source review](../../harness/evaluation/rule-sources.mjs#L83) kiểm tra biên nhận. Chưa có danh tính, phân quyền và quy trình duyệt giáo dục. |
| Chơi thử | A | [serve](../../harness/core/runtime.mjs#L172), [launch suite](../../harness/evaluation/suites.mjs#L161), [UX](../../harness/cli/lib/ux.mjs#L1055) hỗ trợ preview và kiểm tra trình duyệt. Cần giao diện giáo viên tích hợp. |
| Xuất bản cho học sinh | B | [CLI publish](../../harness/cli/ga.mjs#L1867), [GameHub](../../gamehub/serve.mjs#L185) phân phối game đã đăng ký. Cần liên kết riêng theo giáo viên, thu hồi và kiểm tra bản duyệt. |
| Quản lý dự án, tác vụ, quyền truy cập giáo dục | C | [editor](../../harness/cli/lib/editor/index.mjs#L99) lắng nghe loopback và thao tác workspace; [GameHub policy](../../gamehub/policy.mjs#L1) phục vụ danh mục. Chưa thấy backend Studio có các nghiệp vụ này. |

## 4. Ứng viên template

Đã kiểm tra các manifest và mã materializer/solver của năm ứng viên. Ba manifest có `contentBinding` v1 được phát hiện là Card Duel, Action RPG và City Builder. Các lựa chọn dưới đây là đề xuất cần chủ dự án duyệt. Khả năng đổi nội dung có cấu trúc bị giới hạn bởi từng mô hình, không đồng nghĩa có thể sinh game cho mọi môn.

| Template | Gameplay và đầu vào | Đưa kiến thức vào, thay bằng AI | Kiểm thử và độ phù hợp |
|---|---|---|---|
| Card Duel | Xếp thẻ để đạt mục tiêu trong các lượt. [manifest](../../modes/guided/templates/card-duel/template.json#L59) khai báo K1–K4, toán tử và đơn vị. | [compileFill](../../modes/guided/templates/card-duel/build-rules.mjs#L19) kiểm tra mô hình `resistance`/`variance`, tham số và đơn vị. AI có thể đề xuất fill trong mô hình được phép, cần xác nhận ý nghĩa nguồn. | [test content](../../harness/cli/test/card-duel-content.test.mjs#L15), [test rules](../../modes/guided/templates/card-duel/test/rules.test.mjs#L1). Phù hợp bài tính toán thuộc mô hình đã hỗ trợ. Ưu tiên 1. |
| Action RPG | Di chuyển, đánh trúng mục tiêu theo hình học và điều kiện lực; [manifest](../../modes/guided/templates/action-rpg/template.json#L59) khai báo toán tử tích và so sánh. | [materializer](../../modes/guided/templates/action-rpg/materialize.mjs#L255) kiểm tra K1–K4 và mô hình `default`/`area`. AI chỉ điền tham số phù hợp. | [structure tests](../../modes/guided/templates/action-rpg/test/structure.test.mjs#L1) chạy tuyến thắng và thay điều kiện. Có thể phù hợp mô hình hình học/cơ học nếu được chuyên gia xác nhận. Ứng viên 2. |
| City Builder | Xây và điều tiết hệ thống theo lượng, tràn và đường đi. [manifest](../../modes/guided/templates/city-builder/template.json#L59) khai báo đơn vị nước/chất rắn và tốc độ. | [bindKnowledge](../../modes/guided/templates/city-builder/materialize.mjs#L101) kiểm tra charter, đơn vị và mô hình `default`/`settling` tại [dòng 217](../../modes/guided/templates/city-builder/materialize.mjs#L217). AI có thể điền mô hình tương thích, thay luật cần phát triển thêm. | [knowledge tests](../../modes/guided/templates/city-builder/test/knowledge.test.mjs#L1). Hợp bài về dòng chảy và tài nguyên, phạm vi hẹp. Dự phòng. |
| Logic Puzzle | Nối ba luồng tín hiệu bằng các đoạn thẳng/đổi chéo. [validateRules](../../modes/guided/templates/logic-puzzle/build-rules.mjs#L24) kiểm tra bảng, phép nối và nghiệm. | [solver](../../modes/guided/templates/logic-puzzle/game/data/solver.mjs#L37) tìm nghiệm. Có thể đề xuất bảng tương thích, chưa có binding v1; cần adapter và xác minh quan hệ với kiến thức. | [rules tests](../../modes/guided/templates/logic-puzzle/rules.test.mjs#L23) kiểm tra thứ tự, thay probe và nghiệm. Hợp mạch logic hoặc mạng tín hiệu, cần tránh gán nhãn tùy tiện. Ứng viên 3. |
| Branching Story | Quyết định theo trạng thái và hậu quả trong kịch bản xuất bản. [materializer](../../modes/guided/templates/branching-story/materialize.mjs#L153) ghép cấu hình và luật. | [packageMetadata](../../modes/guided/templates/branching-story/materialize.mjs#L54) gắn nguồn cho bối cảnh giấy phép. Chưa có binding v1; AI sinh nhánh mới cần mô hình luật và nguồn mới. | [template tests](../../modes/guided/templates/branching-story/template.test.mjs#L1). Có tiềm năng cho tình huống xã hội, ngôn ngữ; công sức kiểm duyệt cao. Dự phòng sau MVP. |

Đề xuất thử nghiệm Card Duel trước, sau đó chọn Action RPG hoặc Logic Puzzle theo bài học minh chứng và khả năng ánh xạ. Action RPG có binding nhưng ràng buộc toán tử, Logic Puzzle cần adapter mới. Chưa xác nhận bản build tiếng Việt hay khả năng thay nội dung giáo dục tùy ý. [Card Duel locale](../../modes/guided/templates/card-duel/materialize.mjs#L51) khai báo `en` và `zh-CN`.

## 5. Kiến trúc MVP đề xuất

```text
Giáo viên → Studio UI/API → lưu tài liệu gốc có phiên bản
  → worker đọc và chuẩn hóa → đoạn nguồn có vị trí
  → AI có cấu trúc → kiến thức + bằng chứng + mức chưa chắc chắn
  → giáo viên kiểm tra kiến thức → bộ lọc template và đề xuất
  → adapter Game-Anything → build → verify → chơi thử
  → giáo viên sửa và duyệt đúng phiên bản → phát hành → trình chơi học sinh
```

Đề xuất mô-đun độc lập `education/` cho API/UI, xử lý tài liệu, knowledge, AI, lesson planner, game adapter, review và publishing. Các tên mô-đun là thiết kế mới. Game-Anything giữ nguyên mã lõi, template và GameHub. Adapter khóa commit và gọi CLI/materializer đã kiểm chứng trong workspace riêng. [init](../../harness/cli/lib/init.mjs#L263) và [build](../../modes/guided/templates/build.mjs#L132) đặt điều kiện adoption cần kiểm chứng bằng thử nghiệm tích hợp trước khi chọn đường gọi. Ưu tiên template đã kiểm tra và payload xác định, từ chối nội dung không ánh xạ được.

### Mô hình dữ liệu đề xuất

| Thực thể mới | Trường và quan hệ chính |
|---|---|
| Document / DocumentVersion | Chủ sở hữu, quyền, khóa lưu bản gốc, SHA-256, định dạng, phiên bản parser và trạng thái xử lý. |
| SourceSegment | DocumentVersion ID, text gốc/chuẩn hóa, hash, trang/slide/đoạn hoặc ô, bbox nếu có, phương thức và độ tin cậy OCR. Word dùng chỉ số đoạn, không suy đoán trang. |
| KnowledgeRevision / EvidenceLink | Phát biểu, loại, điều kiện, đơn vị, ngoại lệ, quan hệ tiên quyết; liên kết segment, quote và offset, trạng thái kiểm tra và người duyệt. |
| LessonRevision / Objective | Môn, lớp, thời lượng dự kiến, mục tiêu quan sát được và ID kiến thức đã duyệt. |
| GameRevision / Build | Template và phiên bản, payload, ánh xạ luật → kiến thức, seed, hash artifact, phiên bản adapter và kết quả verify. |
| Review / Publication | Người duyệt, quyết định, lý do, digest và revision; publication trỏ đến build bất biến, quyền xem và thời điểm thu hồi. |
| Job | Loại, input revision, trạng thái, lease, số lần thử, lỗi và idempotency key. |

Knowledge của Studio là nguồn chuẩn. Adapter xuất phần tương thích sang `requirements.json`, `design/knowledge.json` và nguồn UTF-8 theo [source checker](../../harness/evaluation/rule-sources.mjs#L44). Cần bảng ánh xạ dòng văn bản xuất ra về segment gốc. [inspectSourcePassage](../../harness/evaluation/rule-sources.mjs#L44) chỉ so khớp quote với dòng và phiên bản, không đọc PDF hoặc xác minh ý nghĩa. [sourceReviewProblem](../../harness/evaluation/rule-sources.mjs#L73) kiểm tra tên người duyệt khác người tạo và digest; Studio phải xác thực danh tính thật.

Mỗi luật ảnh hưởng kết quả cần liên kết knowledge revision và bằng chứng. Kiểm tra số, đơn vị, biên và ngoại lệ bằng test độc lập. AI chỉ đề xuất dữ liệu theo schema, không tạo mã thực thi hoặc tự duyệt. Sửa knowledge hay game tạo revision mới và yêu cầu duyệt lại phần bị ảnh hưởng. Chỉ xuất bản build hiện hành có nguồn hợp lệ, kiểm thử bắt buộc đạt và giáo viên duyệt đúng digest. Không đóng gói tài liệu riêng vào game công khai.

### Công nghệ đề xuất và điểm tích hợp

- Backend mô-đun bằng Python/FastAPI, PostgreSQL lưu metadata, revision và job; lưu bản gốc trong thư mục riêng có phân quyền. Worker riêng cho parser và build. Đây là lựa chọn đề xuất, chưa có trong repo.
- PDF có text dùng pypdf hoặc PyMuPDF sau đánh giá giấy phép và chất lượng. DOCX dùng python-docx, PPTX dùng python-pptx. Tesseract và dữ liệu tiếng Việt là phương án OCR nếu được duyệt. Kiểm tra riêng bảng, công thức, ảnh và layout. Dữ liệu scan có thể hoãn theo D-008.
- AI qua interface provider, JSON schema và bộ kiểm tra nguồn phía server. Không cần AI để quyết định quyền truy cập. Template registry lọc mô hình, đơn vị, mục tiêu và locale trước khi AI xếp hạng.
- Node.js chạy adapter và kiểm thử browser bằng Playwright, vốn được khai báo trong [package.json](../../package.json#L88). Tái sử dụng kiểm thử và ý tưởng UI của editor. [editor routes](../../harness/cli/lib/editor/index.mjs#L22) chỉ phục vụ workspace loopback, không là API đa người dùng.
- Dùng mô hình origin tách biệt của [GameHub policy](../../gamehub/policy.mjs#L9) và [launcher](../../gamehub/play.mjs#L44). Studio cần quyền truy cập publication riêng, sandbox, CSP và kiểm tra `postMessage`. [GameHub build](../../gamehub/build.mjs#L154) phục vụ danh mục đã chuẩn bị, chưa quản lý vòng đời duyệt của giáo viên.

## 6. Các phương án cần chủ dự án cân nhắc

### Xử lý học liệu và D-008

| Phương án | Lợi ích | Hạn chế |
|---|---|---|
| Parser cục bộ | Tài liệu gốc ở máy hoặc máy chủ do đơn vị quản lý, kiểm soát vị trí và phiên bản | Cần vận hành parser, xử lý layout khó và bảo vệ worker trước tệp lỗi |
| Dịch vụ tài liệu đám mây | Có thể giảm công sức vận hành OCR/layout | Dữ liệu rời môi trường, phát sinh phí và phụ thuộc điều khoản, vùng lưu trữ |
| Kết hợp | Text xử lý cục bộ, chỉ chuyển trang khó khi được đồng ý | Phức tạp hơn về đồng ý, định tuyến và kiểm toán |

Khuyến nghị thử PDF có text, DOCX, PPTX trên bộ mẫu có quyền sử dụng. Đo độ đúng vị trí và tiếng Việt trước khi quyết định OCR, ảnh và template. Hoãn OCR giúp thu hẹp MVP nhưng chưa là quyết định đã chốt.

### AI và D-007

| Phương án | Lợi ích | Hạn chế |
|---|---|---|
| Mô hình chạy cục bộ | Kiểm soát dữ liệu và kết nối | Cần tài nguyên máy và đánh giá chất lượng tiếng Việt, schema, tốc độ |
| API mô hình bên ngoài | Dễ thử nghiệm và điều chỉnh năng lực | Chi phí theo sử dụng, độ trễ, điều khoản lưu dữ liệu và nguy cơ lộ nội dung |
| Kết hợp theo chính sách | Có thể chọn theo mức nhạy cảm | Cần kiểm soát tuyến gửi, đồng ý và kiểm thử nhiều provider |

Đề xuất interface provider và chế độ giả lập cho test. Chưa chọn nhà cung cấp. Trước khi gửi dữ liệu phải xác định loại dữ liệu, mục đích, bên nhận, thời hạn lưu, quyền đồng ý và điều kiện xóa. Khóa API ở backend qua secret store hoặc biến môi trường bảo vệ; không đưa vào trình duyệt, Git, prompt hay log. Giới hạn ngân sách theo tác vụ, lưu số token và chi phí ước tính theo bảng giá cấu hình, cache theo hash và giới hạn retry. Chưa có số liệu chi phí thực tế của Studio.

### Windows và trình duyệt

[Harness README](../../harness/README.md#L127) hướng dẫn WSL trên Windows và ghi Windows native chưa xác minh. Chọn thử WSL2 cho CLI và browser, hoặc native nếu kiểm chứng được. WSL thêm chi phí vận hành đường dẫn và mạng; native thuận tiện cho máy giáo viên nhưng phải kiểm tra filesystem, symlink và Playwright. Dữ liệu nhạy cảm cần phân quyền trên cả hai môi trường.

[presentation](../../harness/cli/lib/presentation.mjs#L5) có profile desktop/phone và [UX suite](../../harness/cli/lib/ux.mjs#L1055) kiểm tra viewport và thao tác chạm. Đây là cơ chế kiểm thử, chưa chứng minh các template chạy tốt trên điện thoại thật. Cần kiểm tra build được chọn trên desktop, phone mô phỏng và thiết bị thật, bao gồm xoay màn hình, chạm và đọc tiếng Việt.

## 7. Bảo mật và rủi ro

- Tệp tải lên có thể chứa mã độc, macro hoặc ZIP bomb. Đề xuất kiểm tra định dạng thực, giới hạn kích thước sau giải nén, số trang, CPU/RAM, chặn truy cập mạng từ parser và không chạy macro.
- Học liệu là dữ liệu không tin cậy có thể chứa chỉ dẫn gây nhiễu AI. Tách nội dung khỏi chỉ dẫn, kiểm tra schema/ID/quote và giới hạn quyền công cụ. Kiểm tra quote không bảo đảm diễn giải đúng.
- Quyền tác giả và dữ liệu cá nhân cần chính sách lưu giữ, xóa và chia sẻ. Phân quyền theo dự án trên từng request, hạn chế log và không đưa nguồn riêng vào artifact công khai.
- [source checker](../../harness/evaluation/rule-sources.mjs#L112) kiểm tra scope và đường dẫn. Không dùng nó làm hệ thống phân quyền người dùng.
- [content binding](../../modes/guided/templates/build.mjs#L148) phụ thuộc hash cấu trúc và đơn vị. Nội dung ngoài mô hình có thể bị từ chối. Cần bài minh chứng và test ánh xạ trước khi mở rộng.
- [groundTruth](../../harness/evaluation/suites.mjs#L789) phụ thuộc khả năng game, runner và bằng chứng. Kiểm thử kỹ thuật chưa chứng minh hiệu quả sư phạm. Cần giáo viên xem và chơi thử.

## 8. Kiểm tra đã chạy và giới hạn

Kiểm thử chọn lọc đã chạy trên Windows, không cài dependency và không chạy toàn bộ bộ test

```powershell
node --test harness/cli/test/rule-sources.test.mjs harness/cli/test/card-duel-content.test.mjs modes/guided/templates/logic-puzzle/rules.test.mjs modes/guided/templates/action-rpg/test/structure.test.mjs
```

Kết quả exit 1, 10 pass và 5 fail. Các test structure Action RPG và phần lớn test Logic Puzzle qua. Card Duel không nạp được `es-module-lexer`. Một số test source báo tệp không được xem là regular file; hai lỗi `EPERM` xuất hiện khi tạo symlink trong thư mục tạm. Chưa xác định nguyên nhân đầy đủ của lỗi regular file trên Windows. Cần chạy lại trong môi trường được hỗ trợ sau khi cho phép cài dependency và kiểm tra quyền. Không chạy browser, build production hay kiểm thử end-to-end.

Đã kiểm tra phiên bản và trạng thái bằng `git status --short --branch`, `git rev-parse HEAD`, `git branch -vv`, `git remote -v`, `node --version` và `git status --porcelain=v1 --untracked-files=all`. Kiểm tra khác biệt với `git diff --name-status main HEAD`. Đã đọc bốn tài liệu bằng `Get-Content -Raw AGENTS.md; Get-Content -Raw PROJECT_STATUS.md; Get-Content -Raw DECISIONS.md; Get-Content -Raw ROADMAP.md`.

Đã dùng `rg -n` và `Get-Content` để lần theo các hàm và vị trí dẫn trong báo cáo. Tìm parser bằng lệnh sau, không có kết quả khớp trong phạm vi này

```powershell
rg -n 'pdfjs|pypdf|pdfplumber|python-docx|python-pptx|mammoth|tesseract|paddleocr|\.docx|\.pptx' --glob '*.mjs' --glob '*.py' --glob '*.json' --glob '!npm-shrinkwrap.json' --glob '!games/**' --glob '!modes/guided/templates/**' --glob '!harness/cli/test/**'
```

Một số truy vấn `rg` dùng wildcard đường dẫn kiểu shell Unix trên PowerShell báo lỗi đường dẫn. Đã đọc lại các manifest và tệp liên quan bằng `Get-Content` và liệt kê thư mục PowerShell. Chưa xác minh cài đặt Windows native, WSL2, dịch vụ AI, OCR hoặc điện thoại thật.

## 9. Quyết định cần chủ dự án phê duyệt

1. D-007 — Chọn xử lý cục bộ, API hoặc kết hợp; xác định dữ liệu được gửi, cơ chế đồng ý, lưu khóa, ngân sách và thời hạn lưu.
2. D-008 — Chọn định dạng đầu tiên, có đưa OCR/ảnh vào MVP hay không, và bộ 2–3 template cùng bài học minh chứng. Khuyến nghị thử Card Duel và một trong Action RPG hoặc Logic Puzzle.
3. Chọn bài học mẫu, khối lớp và tiêu chí chấp nhận độ đúng kiến thức, trải nghiệm chơi và tiếng Việt.
4. Chọn môi trường chạy Windows/WSL2 sau thử nghiệm CLI, source checks và trình duyệt.
5. Chọn phạm vi liên kết học sinh, quyền truy cập và chính sách giữ/xóa học liệu. Quản lý lớp và phân tích học tập vẫn hoãn theo D-009.

Phase 0 hoàn thành phần khảo sát mã và đề xuất. Việc chấp thuận phạm vi, xử lý các lỗi kiểm thử và xác nhận kiến trúc vẫn thuộc quyết định tiếp theo của chủ dự án. Không triển khai MVP trong khảo sát này.

## 10. Kiểm tra tài liệu sau khi viết

`git diff --check` không báo lỗi. Đã chạy `git diff --stat`, `git diff -- PROJECT_STATUS.md ROADMAP.md`, `git diff --name-only` và `git status --short --branch --untracked-files=all`. Kiểm tra đích liên kết tương đối trong báo cáo bằng PowerShell cho kết quả 0 liên kết thiếu.

`git check-ignore -v docs/reports/PHASE_0_CURRENT_REPOSITORY_SURVEY.md` cho thấy quy tắc `/docs/` tại `.gitignore:41`. Báo cáo đã được tạo trên đĩa nhưng Git mặc định bỏ qua. Chưa thay đổi quy tắc ignore hoặc staging. Chủ dự án cần chọn cách theo dõi báo cáo khi muốn đưa vào Git.
