# Repository Game Research — Gameplay, Visual Design & G1 Review

**Khảo sát tại:** `0294a4380069cc1339620849dd910d7c25736a16`
**Nhánh:** `docs/ai-learning-game-studio-project-control`
**Phạm vi:** đọc mã nguồn và tài liệu, kiểm kê game/template, chạy smoke check trình duyệt có giới hạn; không sửa gameplay, G1 hay runtime.

## 1. Kết luận điều hành

Checkout này có 25 thư mục game với `ga.json` và entry page tồn tại. GameHub cấu hình 23 trong số đó trong `firstParty`; `os-clinic` là game community không nằm trong danh sách first-party và `sunset-run` có trong repository nhưng không được cấu hình first-party. Không tìm thấy `qa/verification.json` trong bất kỳ game cục bộ nào, vì vậy chỉ có thể xác nhận mã và entry tồn tại; không thể dùng semver, việc có trong catalog hay smoke launch để khẳng định trạng thái phát hành đã được xác minh.

Có 31 họ template trong `modes/guided/templates` cộng `_shared`. Chúng là các bộ materializer/rules/scene có ràng buộc, không phải 31 game có sẵn để nội dung tùy ý đổ vào. Repo đã có nhiều ví dụ tốt về việc biến quyết định chuyên môn thành luật chơi: quản lý hệ sinh thái, dự báo, thiết kế mạch, điều tra bằng chứng, xây dựng vật lý và giải bài toán bảo toàn thể tích.

G1 hiện làm tốt phần truy nguyên nguồn, cấu trúc hồ sơ, phản hồi sai/đúng, khả năng tiếp cận thao tác và hướng dẫn theo ngữ cảnh. Điểm yếu chính không phải “thiếu câu hỏi” mà là nhịp chơi vẫn gần với đọc thẻ rồi phân loại/liên kết/nộp. So với Brushwalk, Ecology, Circuits và Wreck-It, thế giới G1 ít phản ứng với hành động, hậu quả và tiến triển còn mỏng, nên chưa đạt độ nhập vai và động lực chơi lại mà định hướng Home Learning yêu cầu.

Khuyến nghị không bỏ điều tra hồ sơ. Nên giữ bằng chứng và lập luận làm lõi, nhưng phát triển G1 thành chuỗi khám phá có mục tiêu: đi tới vị trí, tìm/chọn bằng chứng, nối quan hệ, thử giả thuyết, nhận hậu quả giải thích được, rồi tổng kết theo rubric. Chỉ mô phỏng hậu quả được đánh dấu là suy luận thiết kế; không biến chúng thành dữ kiện SGK.

## 2. Phương pháp và giới hạn

- Kiểm tra `games/*/ga.json`, entry page, `gamehub/catalog.config.json`, template registry và mã rules/view của các game tiêu biểu.
- Đọc luồng rules/state và UI thay vì suy ra gameplay từ tên hoặc hình bìa. Các đường dẫn mã nguồn cụ thể được nêu ở từng phần.
- Smoke check cục bộ đã mở Brushwalk, Wreck-It, Ecology, Weather, Circuits, Garden và G1 trong trình duyệt; đã kích hoạt một số thao tác đầu tiên ở Brushwalk, Wreck-It, Ecology, Weather và Circuits. Đây không phải playthrough đầy đủ, usability study, kiểm tra thiết bị thật hoặc kiểm chứng học tập.
- Không xác minh trực tiếp nội dung SGK, quyền sử dụng tài sản, hiệu năng trên nhiều điện thoại, accessibility audit, QA verification artifacts hoặc mức độ sẵn sàng phát hành.
- `engine`, `version`, `platforms`, catalog membership là metadata khai báo; chúng không chứng minh chất lượng, tương thích đầy đủ hay trạng thái phát hành.

## 3. Kiểm kê game trong checkout

Tất cả 25 mục dưới đây có `games/<id>/ga.json` và `game/index.html`. “Plain/3D” là giá trị `engine` khai báo; với `objection` trường này không được khai báo. Những game không nêu platforms không được suy diễn là không chạy trên điện thoại.

| ID | Tên khai báo | Trọng tâm chơi | Engine / platforms khai báo | Catalog |
|---|---|---|---|---|
| `bridge` | Truss Me! | Thiết kế giàn, lực và vật liệu | plain | first-party |
| `brushwalk` | A Flight Through Van Gogh | Khám phá bay qua cảnh nghệ thuật | 3d; desktop, phone |
| `circuits` | Light the Town | Lắp tải, nhánh mạch, cầu chì | plain | first-party |
| `ecology` | Ten Winters | Quản lý hệ sinh thái qua nhiều năm | plain | first-party |
| `garden` | Three Glass Jars | Đong/chuyển thể tích bằng logic | 3d; desktop, phone |
| `genetics` | What Will Bloom | Lai giống và suy luận di truyền | plain | first-party |
| `glider` | Glide Home | Bay xuyên vùng khí nâng | 3d | first-party |
| `hanzi` | Piece by Piece | Ghép bộ phận chữ Hán trong nhịp phục vụ | plain | first-party |
| `harmony` | Street Band | Hòa âm và cadence theo thời gian | plain | first-party |
| `heritage-dossier` | Hồ sơ Di sản | Điều tra, phân loại và liên kết bằng chứng | plain; desktop, phone | first-party |
| `monetary` | Twelve Months at the Bank | Điều hành chính sách tiền tệ theo độ trễ | plain | first-party |
| `objection` | 异议！ | Phản ứng tại phiên tòa | chưa khai báo | first-party |
| `orbit` | Space Courier | Lập kế hoạch chuyển quỹ đạo/nhiên liệu | plain | first-party |
| `os-clinic` | Clinic Scheduler | Lập lịch tiến trình hệ điều hành | plain | community/other |
| `pharma` | Auntie Chen's Pills | Quản lý dược động học | 3d | first-party |
| `reaction` | Not One Atom | Cân bằng và lập kế hoạch phản ứng | plain | first-party |
| `reef` | Pip Sings | Nhận biết biến đổi cao độ | 3d; desktop, phone | first-party |
| `relay` | Relay 09 | Giải mã tín hiệu Morse | 3d; desktop, phone | first-party |
| `sky` | Air Mail | Điều khiển quỹ đạo bay/gió ngang | 3d; desktop, phone | first-party |
| `sorter` | Big-O Warehouse | Chọn thuật toán theo chi phí thực tế | plain | first-party |
| `sunset-run` | Sunset Run | Đua arcade | plain; desktop, phone | không nằm trong `firstParty` |
| `traffic` | Green Wave | Điều phối đèn giao thông | 3d | first-party |
| `triage` | Who's Next | Ưu tiên phân loại cấp cứu | plain | first-party |
| `weather` | Tomorrow's Sky | Dự báo hai bước và quản lý trust | plain | first-party |
| `wreck-it` | WRECK IT! | Phá dỡ có quota và cân bằng kết cấu | plain; desktop, phone | first-party |

Danh sách lấy từ thư mục game và manifest, không phải đánh giá trạng thái “hoàn chỉnh/thử nghiệm”. Không có `qa/verification.json` cục bộ để phân loại release. `os-clinic` có mã local nhưng log GameHub trước đó bỏ qua nó vì thiếu QA verification; `sunset-run` hiện không được chọn trong `firstParty`. Hai trường hợp này cần được xử lý riêng trước khi gọi catalog là danh sách game được Hub phát hành.

## 4. Template families

`modes/guided/templates/README.md` liệt kê 31 họ: action RPG, auto-battler, balance-3d, branching-story, breeding-sim, builder-sandbox, card-duel, card-roguelite, city-builder, conveyor-action, courtroom-reaction, fishing, forecast-duel, grid-tactics, investigation, logic-puzzle, orbital-puzzle, platformer, policy-turns, production-chain, racing, room-management, rts-lite, soaring-race, sports, story-rpg, survival-crafting, timing-arcade, tower-defense, traffic-3d, truss-bridge. `_shared` là mã dùng chung chứ không phải họ thứ 32.

Theo `modes/guided/templates/README.md` mục “Re-theme contract” và `build.mjs`, mỗi họ có theme/rules/materializer và hợp đồng action/observation riêng. Thay tên, locale, palette, art slot và tham số rule không tự làm cho một template thành phù hợp với môn học mới. Khi môn học cần action space hay transition model khác, tài liệu yêu cầu rules module, observation schema và verifier tương ứng. Nên chọn template theo quyết định người học lặp lại, không theo nhãn thể loại.

Nhóm tham khảo rõ nhất cho G1 là `investigation` (đối chiếu bằng chứng và kết luận), `branching-story` (lựa chọn ảnh hưởng đường truyện), `logic-puzzle` (ràng buộc/route), `builder-sandbox` (thử nghiệm cấu trúc), `forecast-duel` (dự báo và phản hồi theo thời gian), `room-management` (hành động gắn vào vị trí/ngữ cảnh). Mỗi họ vẫn cần audit contract và khả năng provenance trước khi tái sử dụng; report không khẳng định template có gắn citations giáo dục sẵn.

## 5. Nghiên cứu sâu các game tiêu biểu

### 5.1 Brushwalk — khám phá và quan sát

**Gameplay:** người chơi bắt đầu bằng “Take flight”, điều khiển bay bằng phím/drag, đi qua chuỗi cảnh và tác phẩm; journey/scenery tổ chức tuyến và cảnh, còn `game.js` giữ input/trạng thái trình bày. Người chơi khám phá, nhìn và nghe thay vì chỉ trả lời câu hỏi. `ga.json` mô tả mục tiêu quan sát sắc vàng, nét cọ và đường cong; metadata `claims.knowledge: false` cho thấy không nên xem game này như ví dụ về claims kiến thức đã được xác nhận.

**Hình ảnh/UX:** thế giới 3D phong cách tranh, cảnh chuyển động, landmark/tác phẩm, âm thanh và nhạc làm cho tiến trình khám phá có chất riêng. Nút khởi hành giúp vào game nhanh, nhưng smoke check không đủ để đánh giá đầy đủ hướng dẫn, khả năng tiếp tục sau reload hay thao tác trên điện thoại thật.

**Kỹ thuật:** `games/brushwalk/game/game.js`, `journey.js`, `scenery.js` và `assets/works.js` tách điều khiển, tuyến/cảnh và dữ liệu tác phẩm; Three.js được bundle tại `assets/three/`. Có thể học cách đóng gói tuyến và tương tác khám phá. Không nên mang nguyên renderer 3D vào G1 trước khi chứng minh gameplay mới cần nó.

**Giá trị cho giáo dục:** discovery có thể gắn mỗi địa điểm với mục tiêu/nguồn, nhưng “đi qua cảnh đẹp” tự nó chưa phải bằng chứng vận dụng. Với G1, dùng khám phá để đặt bằng chứng trong không gian và buộc người chơi giải thích vì sao thu thập nó.

### 5.2 Ecology — chiến lược, mô phỏng và hậu quả trễ

**Gameplay:** người chơi quản lý đàn hươu/sói, đồng cỏ và hành động theo mùa trong 10 năm. Culling, release, feeding, restoring meadow và kết thúc mùa tạo trade-off. Mô phỏng có độ trễ khiến hành động ngắn hạn ảnh hưởng trạng thái sau đó, tạo lý do quan sát và lập kế hoạch thay vì đoán một đáp án.

**Hình ảnh/UX:** thung lũng paper-cut, nhân vật, hotspot đặt hành động trên vật thể có ý nghĩa; coach và bubble phản hồi ngay quanh vị trí thao tác. HUD đưa biến trạng thái ra trước mắt. Đây là ví dụ tốt về tutorial nằm trong hành động. Độ dày mô hình và 10 năm có thể gây tải nhận thức; dùng giới hạn thời gian/biến vừa đủ cho bài học.

**Kỹ thuật:** `games/ecology/game/rules.js` tách `init`, legal `actions`, `apply`, `status`, `progress`, tags; `main.js` là lớp view/canvas/hotspot/coach. `design/knowledge.json` mô tả liên hệ giữa mechanic và knowledge goal. Comment trong rules cho biết random weather được rút ở reset; do đó không nên gọi hoàn toàn deterministic nếu chưa kiểm tra seed/time path.

**Giá trị giáo dục:** tốt cho sinh học, khoa học xã hội hoặc môn cần trade-off thời gian. Khi đem vào nội dung có nguồn, cần phân biệt dữ kiện nguồn với tham số mô phỏng; hậu quả mô phỏng phải hiện rõ là giả định của game.

### 5.3 Weather — dự báo, chuỗi quyết định và gợi ý đúng lúc

**Gameplay:** mỗi ngày có hai bước: chọn pennant ấm/lạnh, rồi chọn cờ thời tiết; kết quả mở ra sau đó, trust và hits tích lũy qua 16 ngày. Người chơi phải dự đoán và điều chỉnh, không chỉ phân loại thuật ngữ. Rules và in-game state/report thể hiện vòng lặp hai giai đoạn.

**Hình ảnh/UX:** cảnh minh họa dạng truyện, cờ/pennant làm affordance rõ, hướng dẫn ngày đầu gắn prompt vào hành động đầu tiên. Cấu trúc “mục tiêu → một prompt cạnh nút → phản hồi sau click” là mẫu hữu ích cho tự học.

**Kỹ thuật:** `games/weather/game/rules.js` quản lý giai đoạn/ngày/trust; `main.js` đảm nhiệm render và coaching. Browser smoke check đã chọn `temp-warmer`, xác nhận UI chuyển sang cờ thời tiết với “Warmer pennant clipped”. Đây chỉ là kiểm tra thao tác đầu tiên, không phải xác minh hết luật.

**Giá trị giáo dục:** dự báo phù hợp với kiến thức có quy luật quan sát và nhiều lượt. Với nội dung sách, cần đưa ra tín hiệu/nguồn trước dự đoán, cho phản hồi giải thích và tránh chấm cứng nơi nhiều phương án hợp lý.

### 5.4 Circuits — xây dựng cấu hình và kiểm tra hậu quả

**Gameplay:** người chơi phân tải vào line, chọn nối song song/nối tiếp, chọn cầu chì và chạy hệ thống trước giờ cao điểm. Không gian mạch cho phép học sinh thấy cấu hình là quyết định; chỉ số dòng/điện và trạng thái sáng/tắt phản hồi hậu quả.

**Hình ảnh/UX:** thị trấn đêm neon, tải đặt trong cảnh, nhân vật/callout và tutorial theo từng bước. Smoke check đặt Grandma load và cho thấy line A lên 3/15 A cùng yêu cầu tải tiếp theo; không đại diện cho một ván hoàn chỉnh.

**Kỹ thuật:** `games/circuits/game/rules.js` có action/transition và `runTick`; `main.js` tổ chức tutorial, canvas và UI. `store/play-steps.mjs` là dấu vết script browser input. Đây là mẫu đáng học cho thao tác kéo/đặt có phản hồi trạng thái.

**Giá trị giáo dục:** có thể dùng cho khoa học, toán hoặc hệ thống có cấu trúc. Bài học nên khiến người chơi thiết kế, thử và chẩn đoán cấu hình; phần giải thích cần phân biệt mô hình giản lược với thế giới thực.

### 5.5 Wreck-It — physics interaction và mục tiêu nhiều ràng buộc

**Gameplay:** người chơi nhận quota phá dỡ và phải đạt mục tiêu nhưng vẫn giữ cân bằng sàn/kết cấu. Vật thể, khối lượng, support footprint và physics tạo phản hồi không hoàn toàn là câu hỏi nhị phân. Có Contracts, Survival và Sandbox; smoke check chỉ mở PLAY và màn hướng dẫn contracts.

**Hình ảnh/UX:** diorama 3D-like giàu chi tiết, công cụ có affordance trực quan, camera/animation/particles/audio làm cho mỗi cú đánh có trọng lượng. Mã dùng renderer/custom modules; `engine: plain` trong manifest nhắc rằng visual “3D-like” không đồng nghĩa engine Three/WebGL.

**Kỹ thuật:** `rules.js` mô hình action/state/score/finish; physics/plans/art/stage modules chia cơ chế, bố trí và vẽ. `main.js` điều phối UI/game loop. Cấu trúc lớn và tài sản riêng khiến chi phí tích hợp cao hơn các 2D rules game.

**Giá trị giáo dục:** tốt để học sinh thao tác với ràng buộc và thấy hậu quả. G1 có thể học “mục tiêu có nhiều điều kiện” và “hành động có phản hồi”, nhưng chưa cần phá vật lý vào hồ sơ di sản.

### 5.6 Garden — puzzle, bảo toàn và khả năng sửa thử

**Gameplay:** chọn lọ và rót nước đến mục tiêu thể tích, có undo/hint/replay và chấm tối ưu số lần rót. `garden.js` có `solve()` và `pickJar()`; đây là vòng lặp ngắn, luật rõ, học qua thử/sửa.

**Hình ảnh/UX:** sân vườn 3D, nước chuyển động và bướm tạo cảm giác hoàn thành dễ chịu. Smoke check chỉ mở màn đầu; không kết luận chi tiết về playthrough.

**Kỹ thuật/giáo dục:** solver/logic puzzle là ví dụ về tách lời giải khỏi cảnh vẽ và cung cấp undo/hint. Với G1, bài học có thể dùng quan hệ evidence-slot như puzzle, nhưng không nên biến mọi quan hệ diễn giải thành một đáp án duy nhất.

## 6. Cơ chế đáng học hỏi và khả năng dùng lại

| Cơ chế | Ví dụ repo | Khả năng cho Studio | Điều kiện/rủi ro |
|---|---|---|---|
| Khám phá có mục tiêu | Brushwalk | Học hỏi và thiết kế lại | Mỗi điểm khám phá phải gắn mục tiêu, bằng chứng hoặc hành động; tránh chỉ “đi dạo” |
| Mô phỏng trade-off, hậu quả trễ | Ecology, Monetary | Học hỏi mạnh | Công khai giả định mô hình, nguồn tri thức và bất định; không giả là dữ kiện SGK |
| Dự đoán → quan sát kết quả → điều chỉnh | Weather | Có thể tái sử dụng nguyên lý | Cần rubric nhiều đáp án hợp lý và feedback giải thích |
| Lắp cấu hình/giải constraint | Circuits, Bridge, Garden | Mẫu gameplay phù hợp nhiều môn | Rules/observation phải mã hóa domain; template re-theme đơn thuần có thể không đủ |
| Vật lý và hậu quả không gian | Wreck-It, Bridge | Thiết kế lại có chọn lọc | Chi phí, accessibility và giải thích nhân quả; không đồng nghĩa mọi bài học cần physics |
| Hướng dẫn neo vào action | G1, Ecology, Weather, Circuits | Nguyên lý trực tiếp tái dùng | Nội dung guidance phải độc lập locale với learning content |
| Feedback state-visible | Circuits, Ecology, Weather | Dùng nguyên tắc | Hiển thị thay đổi liên quan đến tri thức và giải thích vì sao |
| Evidence cards/source locations | G1 | Tái dùng trực tiếp về cấu trúc | Cần review học thuật, nguồn/version và mức trust; citation không chứng minh diễn giải đúng |
| History/resume xuyên thiết bị | Một số game hiện lưu local; G1 resume local | Chưa có nền tảng sản phẩm đủ tin cậy | Backend/account/sync chưa được quyết định; không khẳng định game đã hỗ trợ server resume |

“Tái sử dụng trực tiếp” ở đây chủ yếu là pattern/contract đã chứng minh trong repo. Không khuyến nghị copy art hoặc ghép trực tiếp code game khác vào G1. Một sản phẩm đa môn cần tách knowledge IDs, objectives, source references, feedback language và UI locale; luật game là adapter theo miền, không hard-code tiếng Anh Unit 6 vào contract chung.

## 7. Đánh giá G1 — Heritage Dossier

### Điều đang làm tốt

- `games/heritage-dossier/game/content.js` tạo evidence cards có `sourceId`, section, printed/PDF page, paragraph, `origin: textbook_evidence`, evidence status và teacher review; các case được đánh dấu `design_inference`. Đây là phân định nguồn/diễn giải đúng hướng.
- `rules.js` kiểm tra card IDs và provenance fields, chỉ mở submit khi có lựa chọn và slot link hợp lệ; báo cáo có score first-pass (10 điểm phân loại + 15 điểm nếu toàn bộ đúng), giữ first score, phân biệt claimed với mastery-not-assessed.
- `main.js` hỗ trợ source index, evidence drawer, link bằng nút ngoài drag-and-drop, feedback sau submit và review cục bộ. Hướng dẫn theo ngữ cảnh tại `contextual-guide.js` neo vào action thực; có skip/reopen và đường thao tác keyboard/touch theo các automated checks hiện được status ghi nhận.
- UI/guidance có Việt/Anh trong khi nội dung Unit 6 là tiếng Anh, phù hợp ngôn ngữ giao diện độc lập nội dung.
- Phản hồi sai không tự ghi đè first-pass score. Nguồn được trình bày với vị trí, không chỉ một nhãn “AI nói vậy”.

### Điểm yếu và loại vấn đề

| Hạng mục | Hiện trạng | Phân loại |
|---|---|---|
| Gameplay | Cốt lõi là mở/đọc thẻ, phân loại một finding, link evidence vào slot rồi submit | Thiết kế gameplay: nhịp lặp ít loại hành động, evidence chưa trở thành môi trường để khám phá |
| Khám phá/tiến triển | Case H1–H4 tạo chuỗi hồ sơ nhưng ít hậu quả liên tục từ lựa chọn; nhiều tiến triển nằm ở mở case/điểm | Thiết kế gameplay và nội dung |
| Nhập vai/hình ảnh | SVG minh họa, hotspot và bảng thẻ; ít thế giới chuyển động/nhân vật/hậu quả trực quan hơn các game được khảo sát | Visual design; không phải lỗi kỹ thuật |
| Độ phong phú | Không có biến thể procedural/route đáng kể; replay chủ yếu thử lại đáp án | Thiết kế và dữ liệu |
| Tự học | Coachmarks, feedback và source index giúp tự định hướng; chưa chứng minh usability với người học thật | UX tốt về cấu trúc, hiệu quả chưa kiểm chứng |
| Học thuật | Cards được map-review nhưng teacher review pending; case là design inference; direct textbook validation còn pending theo status | Chất lượng nội dung/kiểm duyệt, không thể giải quyết bằng polish |
| Kỹ thuật tin cậy | Progress/attempt phía client/local; local review không phải authenticated publication; score không chứng minh mastery | Kiến trúc sản phẩm/trust boundary, không phải vấn đề cần “sửa” trong gameplay spike |
| Đa môn | Content và luật gắn Unit 6/heritage; chưa phải generator môn độc lập | Kiến trúc/domain adaptation |

### So sánh ngắn

| Tiêu chí | G1 | Brushwalk | Ecology / Circuits / Weather | Wreck-It |
|---|---|---|---|---|
| Hành động chính | Chọn, nối, nộp | Bay/khám phá/quan sát | Quản lý hoặc dự báo/lắp cấu hình | Tác động vật thể và cân bằng quota |
| Hậu quả thấy được | Feedback đúng/sai và điểm | Thay đổi cảnh/tuyến | Chỉ số, hệ thống/nhân vật thay đổi | Physics, vật thể và cấu trúc phản hồi |
| Provenance | Mạnh nhất trong nhóm được khảo sát | Không phải trọng tâm | Knowledge goal/mechanic có trong metadata/design; không tương đương citation per claim | Mechanics/rules, không phải nguồn giáo trình |
| Replay | Hạn chế | Khám phá tuyến | Khác chiến lược/lượt | Nhiều mode và lựa chọn vật thể |
| Chi phí duy trì | Thấp-vừa | Cao hơn do 3D/assets | Vừa | Cao |

## 8. Đề xuất G1 phiên bản tiếp theo — chưa phải quyết định triển khai

Giữ điều tra bằng chứng làm chủ đề, nhưng đổi nhịp từ “đọc thẻ → điền slot” thành “nhận nhiệm vụ → khám phá hiện trường → thu thập/đối chiếu nguồn → hình thành finding → thử quyết định → xem hệ quả → viết/ghi hồ sơ cuối”. Nên làm một vertical slice duy nhất trước khi mở rộng bốn dossier.

1. **Màn briefing ngắn và goal card.** Dùng nguyên tắc coachmark hiện tại; chỉ đưa một mục tiêu có thể hành động và nút tiếp tục.
2. **Không gian 2D/scene có hotspots hữu nghĩa.** Học từ Ecology/Circuits về action gần vật thể. Hotspot chỉ là bề mặt khám phá; card evidence vẫn phải chứa source ID/location và trạng thái.
3. **Thu thập và xếp evidence trên board.** Cho phép nhiều bằng chứng cùng hỗ trợ một finding khi rubric cho phép; chỉ dùng answer key đã có căn cứ trong knowledge map và duyệt giáo viên.
4. **Thử giả thuyết trước khi nộp.** Cho người chơi chọn/đặt quan hệ, nhận phản hồi về quan hệ còn thiếu hoặc mâu thuẫn, không tiết lộ ngay đáp án.
5. **Hệ quả có nhãn.** Narrative consequence/visual transition có thể là design inference; không trình bày như dữ kiện về di sản, UNESCO, luật hoặc SGK. Thể hiện lý do dựa trên evidence ID.
6. **Kết thúc bằng artifact học tập.** Một dossier/leaflet ngắn có rubric: claim, source-backed support, clarity; phần free writing cần đánh giá giáo viên hoặc rubric minh bạch, không chấm tự động giả vờ chính xác.
7. **Replay hữu ích.** Cho thử route/claim khác, xem lại nguồn, giữ attempt lịch sử tách biệt. Không thay đổi nguồn hoặc score cũ.

| Ưu tiên | Vấn đề | Giải pháp | Tham khảo | Lợi ích | Tác động | Độ phức tạp |
|---|---|---|---|---|---|---|
| P0 | Hành động dồn vào submit cuối | Chia case thành các bước khám phá, liên kết và phản tư; feedback tại từng thao tác | Weather, G1 coach, Circuits | Giảm tải, rõ tiến triển | Cao | Vừa |
| P0 | Đáp án/diễn giải chưa có xác nhận giáo viên | Bắt buộc review từng case/rubric và evidence mapping trước publish | G1 provenance | Tránh biến suy luận thành tri thức xác nhận | Rất cao | Vừa, phụ thuộc workflow chưa có |
| P1 | Scene ít làm thay đổi gameplay | Hotspots/đồ vật chứa clue và mở hành động theo tiến trình | Ecology, Circuits | Khám phá có mục đích | Cao | Vừa-cao |
| P1 | Feedback chủ yếu correctness | Giải thích quan hệ finding-evidence, cho hint theo tầng và retry | Garden, Weather | Học từ lỗi, tự học được | Cao | Vừa |
| P1 | Chơi lại ít ý nghĩa | Nhiều đường evidence/claim hợp lệ theo rubric, giữ history | Ecology/strategy pattern | Tập lập luận, không học thuộc vị trí đáp án | Cao | Cao; cần rubric dữ liệu |
| P2 | Presentation chưa đủ nhập vai | Art direction 2D thống nhất, animation/ambient/audio tùy chọn, responsive | Ecology/Wreck-It | Tăng cảm giác hiện diện | Vừa | Vừa-cao |
| P2 | Gắn Unit 6 quá chặt | Tách locale, evidence, objectives, tasks, rubric và mechanics config | Kiến trúc campaign/knowledge đã duyệt | Mở đường môn khác | Cao | Cao; cần contract tiếp |

Không khuyến nghị chuyển G1 ngay sang RPG 3D. Việc đó có thể tăng chi phí và che lấp điểm cần chứng minh: người học có thật sự phải dùng evidence để ra quyết định hay không. Art/animation nên phục vụ phản hồi và khám phá, không thay cho gameplay.

## 9. Hướng gameplay cho các môn tiếp theo

- **Khoa học:** mô phỏng/chuỗi dự đoán có quan sát, tham số và hậu quả được công khai; dùng Ecology/Weather làm pattern.
- **Toán:** puzzle xây dựng, routing, optimization hoặc proof-like constraints; học từ Garden/Bridge/Orbit.
- **Ngôn ngữ:** hội thoại, sắp xếp/biên tập/đưa thông tin tới đối tượng; tránh chỉ drill từ vựng; hỗ trợ tách UI locale, content language và feedback language.
- **Lịch sử/địa lý:** điều tra nguồn, bản đồ và lập luận nhiều bằng chứng; nguồn/độ chắc chắn phải hiển thị, mô phỏng không được giả làm sự kiện lịch sử.
- **Tin học:** chiến lược thuật toán, scheduling, debugging; học từ Sorter/OS Clinic, nhưng kiểm tra riêng tình trạng Hub/QA của mỗi game.

Nên chọn activity bằng “knowledge → action/decision → observable consequence → explanation/evidence”, sau đó mới chọn template. Một knowledge ID có thể xuất hiện qua nhiều mechanics; một mechanic có thể chở nhiều objectives, nhưng không được làm mờ citation và trust level.

## 10. Thứ tự ưu tiên

1. Giáo viên/subject expert xác thực knowledge map, evidence cards, answer keys và chấp nhận nhiều đáp án/rubric.
2. Thiết kế một G1 vertical slice có action loop mới, giữ source index/provenance và đo được chất lượng giải thích.
3. Chạy usability sessions không hướng dẫn với học sinh mục tiêu và kiểm tra keyboard/touch/responsive trên thiết bị thật.
4. Mới quyết định scope của scene/art/animation/audio dựa trên bằng chứng phiên chơi.
5. Tách content/config khỏi Unit 6 và thử một knowledge set khác; đánh giá xem mechanic có tái sử dụng được hay phải viết adapter/rules mới.
6. Thiết kế trust, review/publication và persistence có xác thực theo quyết định dự án; local client score hiện tại không được nâng thành mastery.

## 11. Tài liệu và mã nguồn tham chiếu

- [G1 package](../../games/heritage-dossier/ga.json), [content](../../games/heritage-dossier/game/content.js), [rules](../../games/heritage-dossier/game/rules.js), [main UI](../../games/heritage-dossier/game/main.js), [contextual guide](../../games/heritage-dossier/game/contextual-guide.js)
- [Brushwalk manifest](../../games/brushwalk/ga.json), [game loop](../../games/brushwalk/game/game.js), [journey](../../games/brushwalk/game/journey.js), [scenery](../../games/brushwalk/game/scenery.js)
- [Ecology rules](../../games/ecology/game/rules.js), [view/coach](../../games/ecology/game/main.js), [knowledge-mechanic map](../../games/ecology/design/knowledge.json)
- [Weather rules](../../games/weather/game/rules.js), [view](../../games/weather/game/main.js)
- [Circuits rules](../../games/circuits/game/rules.js), [view/tutorial](../../games/circuits/game/main.js)
- [Wreck-It rules](../../games/wreck-it/game/rules.js), [game entry/UI](../../games/wreck-it/game/index.html)
- [Garden puzzle](../../games/garden/game/garden.js)
- [Template catalog and re-theme contract](../../modes/guided/templates/README.md), [template builder](../../modes/guided/templates/build.mjs), [Hub catalog](../../gamehub/catalog.config.json)

**Điều chưa thể kết luận:** mức độ “hoàn chỉnh” của toàn bộ 25 game; trạng thái QA/release không có `qa/verification.json`; khả năng chơi trên thiết bị thật; độ hấp dẫn với học sinh; hiệu quả sư phạm; tính chính xác SGK của G1; độ bền resume qua trình duyệt/thiết bị; và quyền sử dụng/tính đầy đủ của media. Các câu hỏi này cần QA artifact, review nguồn và người học thật.
