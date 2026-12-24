# Đặc tả G1 — Hồ sơ di sản

## 1. Trạng thái và phạm vi

Bản đề xuất trên nền `cdf5c6138fbf8e17027fe35708f0a4b299e29c4a`. Chờ chủ dự án và giáo viên phản biện. Chưa có mã game, build, đáp án được giáo viên xác nhận hay bản phát hành. D-007 vẫn Open, D-008 vẫn Proposed.

G1 đánh giá phân loại bằng chứng di sản và đối chiếu ý tưởng với đoạn đọc. Giữ bốn hồ sơ, hai về giá trị và hai về bài đọc. Hồ sơ thứ ba đối chiếu hai đoạn để bao phủ cả A và B. Không kiểm tra nghe, phát âm, kiến thức pháp luật hiện hành hoặc danh hiệu UNESCO hiện hành.

Nguồn tham chiếu là [bản đồ Unit 6 §2 và §7](../learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md). Bản đồ là diễn giải đã rà soát trang lần đầu. PDF gốc chưa được đối chiếu trong nhiệm vụ này. Mọi lời dẫn, nhân vật, cảnh, nhãn lựa chọn, điểm và phản hồi dưới đây là thiết kế mới. Không chép nguyên văn bài đọc hoặc trang sách.

## 2. Hợp đồng nội dung và nguồn

Mỗi hồ sơ có một tình huống, một yêu cầu phân loại hoặc chọn ý chính, và một yêu cầu nối bằng chứng. Học sinh mở thẻ diễn giải có ID nguồn, chọn nhãn rồi chọn thẻ hỗ trợ. Nội dung thẻ hiển thị bằng tiếng Anh lớp 11, có trợ giúp thao tác. Không dùng một đoạn văn tự viết làm trích dẫn nguyên văn SGK.

| Thẻ | Vị trí theo bản đồ | Công dụng |
|---|---|---|
| U6-K01 | Getting Started, trang in 66 / PDF 67 | Tiêu chí giá trị kết hợp |
| U6-K03 | Trang in 66 / PDF 67 | Ví dụ theo sách về cảnh quan và công trình, thẻ hỗ trợ |
| U6-K05 | Trang in 66–67 / PDF 67–68 | Ví dụ theo sách về hát dân gian |
| U6-K06 | Trang in 66–70 / PDF 67–71 | Nhóm ví dụ di sản; không suy ra một nơi thiếu giá trị tự nhiên |
| U6-R01, U6-R02, U6-R03 | Reading, đoạn A, trang in 69 / PDF 70 | Hoạt động truyền thông và thử thách |
| U6-R04, U6-R05, U6-R06 | Reading, đoạn B, trang in 69 / PDF 70 | Nhóm học sinh và sự tham gia |
| U6-R07, U6-R08 | Reading, đoạn C, trang in 69 / PDF 70 | Câu lạc bộ nghệ thuật dân gian |

Mỗi thẻ có `knowledgeId`, `sourceId`, tên ấn bản, phạm vi trang in/PDF, section, paragraph nếu có, `evidenceStatus`, `teacherReview` và revision. ID nguồn trỏ về bản đồ và vị trí SGK được bản đồ ghi nhận. Phân biệt `mapReviewed` với xác minh trực tiếp sách. Trạng thái chờ là mặc định. Không tự tạo quote, dòng văn bản hoặc dấu xác nhận giáo viên. Khi có tài liệu gốc được phép, giáo viên đối chiếu và ghi bằng chứng riêng.

Thẻ tình huống dùng `origin=design_inference`, liên kết kiến thức theo ID. Thẻ diễn giải theo bản đồ dùng `origin=textbook_evidence`. Tình huống giả định không là sự kiện về địa điểm có thật. Khi nguồn chỉ có khoảng trang, giữ nguyên khoảng đó.

## 3. Hồ sơ và đáp án dự kiến

Các mã dưới đây là ID thiết kế, không phải ID kiến thức. Các bộ đáp án là tập hợp chấp nhận đầy đủ. Mọi hồ sơ và thẻ ở trạng thái chờ giáo viên duyệt trước khi học sinh sử dụng.

### H1 — Hai giá trị trong một cảnh

- **Đầu vào** Một cảnh hư cấu có cảnh quan tự nhiên và một ngôi đền cổ. Câu hỏi yêu cầu phân loại giá trị được mô tả, rồi chọn thẻ nêu tiêu chí phân loại. Thẻ lựa chọn K01, K03, K05, K06.
- **Nhiệm vụ 1** Chọn một trong `natural`, `cultural`, `mixed`, `insufficient`. Đáp án `mixed` vì cảnh có cả hai loại giá trị. Đây là áp dụng U6-K01 vào cảnh hư cấu.
- **Nhiệm vụ 2** Chọn thẻ nêu tiêu chí chung. Chấp nhận U6-K01. K03 là ví dụ theo sách, chưa phải định nghĩa mà câu hỏi yêu cầu.
- **Phản hồi** Sai phân loại thì nhắc kiểm tra cả hai dấu hiệu. Sai thẻ thì nhắc phân biệt tiêu chí với ví dụ. Khi hoàn thành hiển thị lý do và vị trí K01.

### H2 — Bằng chứng về nghệ thuật dân gian

- **Đầu vào** Một hồ sơ hư cấu chỉ mô tả hoạt động hát dân gian. Yêu cầu xác định loại giá trị có bằng chứng trong hồ sơ, không kết luận toàn bộ địa điểm chỉ có một loại di sản. Thẻ K01, K03, K05, K06.
- **Nhiệm vụ 1** Chọn từ bốn nhãn như H1. Đáp án `cultural`. Không chọn `mixed` khi hồ sơ chưa cung cấp dấu hiệu tự nhiên.
- **Nhiệm vụ 2** Chọn một thẻ chứng minh ví dụ văn hóa. Chấp nhận U6-K05 hoặc U6-K06. Cả hai đều nêu ví dụ phù hợp với hát dân gian trong bản đồ. Chỉ cần một thẻ hợp lệ.
- **Phản hồi** Nếu chọn `mixed`, nhắc rằng cần dấu hiệu của cả hai loại. Nếu chọn thẻ định nghĩa chung mà thiếu ví dụ, yêu cầu chọn thẻ nói đến hát dân gian. Khi hoàn thành hiển thị hai thẻ có thể chấp nhận.

### H3 — Hai cách huy động người trẻ

- **Đầu vào** Bảng đọc có đoạn A và B được mô tả bằng thẻ diễn giải; đoạn C là lựa chọn đối chiếu. Yêu cầu phân biệt hoạt động truyền thông với nhóm học sinh. Thẻ R01–R06 và R07 làm phương án đối chiếu.
- **Nhiệm vụ 1** Chọn cặp phương pháp trong `social_group`, `social_club`, `group_club`, `insufficient`. Đáp án `social_group`. U6-R01–R03 hỗ trợ truyền thông, U6-R04–R06 hỗ trợ nhóm học sinh và sự tham gia.
- **Nhiệm vụ 2** Điền hai ô bằng chứng theo thứ tự truyền thông, nhóm học sinh. Ô 1 nhận bất kỳ U6-R01, R02 hoặc R03 ở đoạn A. Ô 2 nhận U6-R04 hoặc R05 ở đoạn B. U6-R06 có thể đọc thêm về tác dụng tham gia, nhưng không đủ riêng để chứng minh việc lập nhóm.
- **Phản hồi** Chỉ rõ ô nào chưa nối đúng đoạn hoặc đang chọn hoạt động câu lạc bộ. Khi hoàn thành hiển thị cặp đoạn A/B và các ID đã chọn.

### H4 — Câu lạc bộ nghệ thuật

- **Đầu vào** Ba nhóm ý tưởng truyền thông, nhóm học sinh và câu lạc bộ dân gian. Người chơi cần tìm phương án tạo cơ hội học hoặc trải nghiệm nghệ thuật truyền thống. Thẻ R01, R04, R07, R08.
- **Nhiệm vụ 1** Chọn `social`, `group`, `folk_club` hoặc `insufficient`. Đáp án `folk_club` theo U6-R07–R08, vì yêu cầu nhấn vào thực hành nghệ thuật.
- **Nhiệm vụ 2** Chọn một thẻ hỗ trợ hoạt động đó. Chấp nhận U6-R07 hoặc U6-R08. Hai thẻ đều phù hợp, không bắt buộc một đáp án duy nhất.
- **Phản hồi** Nếu chọn phương án khác, gợi ý xem đoạn nói về trải nghiệm hoặc tập luyện nghệ thuật. Nếu thẻ sai, yêu cầu tìm đoạn C. Khi hoàn thành hiển thị nguồn và lý do.

### Nội dung hiển thị dự kiến

Các thẻ dưới đây là diễn giải ngắn để duyệt, không phải trích nguyên văn. Giáo viên có thể thay cách diễn đạt bằng bản mới và duyệt lại. Mã ngắn trong giao diện ánh xạ một-một sang ID U6.

| Thẻ | Nội dung tiếng Anh dự kiến |
|---|---|
| K01 | A mixed site has value in both nature and culture. |
| K03 | The book links a boat visit in Trang An with scenery and visits to old buildings with history. |
| K05 | The unit introduces a southern Vietnamese tradition of folk singing in community settings. |
| K06 | The unit gives examples such as historic structures, songs and festivals. |
| R01 | A photo activity on social media can draw attention to a heritage site. |
| R02 | Online posts can help people learn about sites and local traditions. |
| R03 | A postcard challenge is one example of an online activity. |
| R04 | Students could form local groups focused on history and heritage. |
| R05 | A group could share local information and invite young people to discuss preservation. |
| R06 | Hearing young people's views may encourage their participation. |
| R07 | Folk clubs could offer events where people experience traditional arts. |
| R08 | Artists could help students learn traditional songs, instruments or dances. |

H1 dùng câu dẫn *A fictional site has a natural landscape and an old temple. Classify the values described, then select the general rule.* H2 dùng *This file describes a folk singing activity only. Which kind of value is evidenced here? Select an example that supports it.* H3 dùng *Which pair includes an online activity and a student group? Match each to its evidence card.* H4 dùng *Which proposal gives students a chance to experience or learn traditional arts? Select a supporting card.*

| Mã lựa chọn | Nhãn tiếng Anh |
|---|---|
| natural / cultural / mixed / insufficient | Natural / Cultural / Both natural and cultural / Not enough evidence |
| social_group / social_club / group_club / insufficient | Online activity and student group / Online activity and folk club / Student group and folk club / Not enough evidence |
| social / group / folk_club / insufficient | Online activity / Student group / Folk club / Not enough evidence |

H3 có hai ô cố định mang nhãn Online activity và Student group. H1/H2/H4 có một ô thẻ. Chỉ hiển thị lựa chọn của hồ sơ hiện tại. Nếu phân loại sai, hiển thị gợi ý riêng của nhiệm vụ 1. Nếu thẻ sai, hiển thị gợi ý nhiệm vụ 2 tương ứng. Nếu cả hai sai, hiển thị cả hai gợi ý. Khi đúng, hiển thị lý do và vị trí của các thẻ đã chọn. Gợi ý khi sai không tiết lộ mã đáp án.

| Hồ sơ | Gợi ý nhiệm vụ 1 | Gợi ý nhiệm vụ 2 |
|---|---|---|
| H1 | Check both the landscape and the temple. | Look for a general definition rather than a place example. |
| H2 | Classify only the value shown in this file. | Find a card that mentions folk singing. |
| H3 | Separate online promotion from a group of students. | Check the paragraph and purpose of each selected card. |
| H4 | Look for an opportunity to practise or experience the arts. | Look for the paragraph about folk clubs. |

## 4. Luồng, trạng thái và giao diện

| Trạng thái | Hành động và chuyển tiếp |
|---|---|
| `preflight` | Kiểm tra đủ bốn hồ sơ, ID, nguồn, quyền phân phối, bộ đáp án và revision. Thiếu hoặc sai thì sang `blocked`. Bản giáo viên chưa duyệt chỉ được xem trước có nhãn nháp. |
| `ready` | Hiển thị mục tiêu, hướng dẫn và nút bắt đầu. Bản học sinh chỉ mở snapshot đã duyệt. Bắt đầu tạo attempt mới với revision cố định. |
| `editing` | Hiển thị một hồ sơ, thẻ có thể mở, hai nhiệm vụ và nút nộp. Có thể đổi lựa chọn trước khi nộp. Chưa đủ ô thì nút nộp bị khóa. |
| `feedback` | Nộp nguyên bộ đáp án, chấm lần đầu nếu chưa có. Hiển thị phần đúng/sai và gợi ý theo từng ô. Sai thì cho sửa và nộp lại cùng hồ sơ. Đúng thì cho mở hồ sơ kế tiếp. |
| `completed` | Sau khi cả bốn hồ sơ có bộ đáp án hợp lệ, hiển thị điểm lần đầu, số lần sửa và nguồn. Có thể bắt đầu lượt mới. |
| `blocked` | Dừng chấm khi nguồn, revision hoặc dữ liệu không hợp lệ. Hiển thị mã lỗi cho giáo viên. Không bỏ qua hồ sơ hoặc tính điểm 0 cho học sinh. |

Màn hình chơi có tiêu đề hồ sơ, tiến độ 1/4 đến 4/4, vùng thẻ, lựa chọn và vùng phản hồi. Dùng nút và nhãn có thể thao tác bằng bàn phím, không dựa riêng vào màu hay kéo thả. Trên điện thoại xếp thẻ theo cột; giữ vùng phản hồi và nút tiếp tục dễ tìm. Không giới hạn thời gian.

Mỗi lần nộp là một sự kiện nguyên tử. Bộ đáp án đã nộp bị khóa trong lúc phản hồi. Nút sửa mở bản sao cho lần nộp kế tiếp. Hồ sơ đã đúng được khóa trong lượt hiện tại. Nút tiếp tục chuyển đúng một hồ sơ. Thao tác lặp do nhấn đúp không tạo thêm điểm hoặc sự kiện.

Thứ tự cố định H1, H2, H3, H4. Khi mở lượt, kiểm tra mọi mã lựa chọn và thẻ thuộc đúng hồ sơ. H3 yêu cầu hai ID khác nhau theo thứ tự ô; các hồ sơ khác yêu cầu một ID. Đầu vào không đủ ô hoặc mã lạ bị từ chối trước khi tạo lần nộp. Không đổi thứ tự thẻ giữa các lần sửa.

## 5. Chấm điểm và lưu kết quả

Mỗi hồ sơ tối đa 25 điểm. Nhiệm vụ 1 đúng được 10 điểm. Nhiệm vụ 2 được 15 điểm khi nhiệm vụ 1 đúng và toàn bộ liên kết thuộc tập chấp nhận. H3 yêu cầu đúng cả hai ô theo thứ tự. Không có điểm lẻ cho liên kết chưa đủ. Tổng điểm lần đầu từ 0 đến 100, bằng tổng điểm lần nộp đầu của bốn hồ sơ.

Sau khi sửa, điểm lần đầu giữ nguyên. Hồ sơ hoàn thành khi một lần nộp có cả hai nhiệm vụ đúng. Chỉ khi cả bốn hoàn thành thì attempt hoàn thành. Không có thua vĩnh viễn hay ngưỡng điểm để chuyển hồ sơ. Điểm phản ánh lần đầu, trạng thái hoàn thành phản ánh khả năng sửa. Không coi điểm là kết quả kiểm tra chính thức.

Hợp đồng lưu trữ logic đề xuất

| Đối tượng | Trường |
|---|---|
| Gói nội dung | `unitId`, `gameId`, `contentRevision`, `buildDigest`, `cases[]`, `sources[]`, `reviewDigest` |
| Hồ sơ | `caseId`, `prompt`, `options`, `evidenceSlots`, `acceptedTuples`, `knowledgeIds`, `feedbackByError`, `origin` |
| Lượt chơi | `attemptId`, `contentRevision`, `buildDigest`, `status`, `currentCaseId`, `startedAt`, `completedAt` |
| Lần nộp | `eventId`, `attemptId`, `caseId`, `submissionIndex`, `selectedIds`, `firstScore`, `isCorrect`, `timestamp` |

Lần nộp đầu lưu `firstScore`; lần sau để trống trường đó. Tổng suy ra từ lần đầu của từng hồ sơ. Lưu sự kiện trước khi chuyển trạng thái. Dùng `eventId` để chống gửi trùng. Khôi phục cùng revision từ sự kiện đã lưu. Khi lưu thất bại, giữ bản nhập và cho thử lại với cùng ID. Làm lại tạo `attemptId` mới, điểm từ 0, giữ lượt cũ. Thay nội dung tạo revision mới và lượt mới, không trộn điểm.

Giao diện lưu trữ và nơi lưu thật còn tùy phương án tích hợp được duyệt. Bản chơi thử có thể dùng bộ nhớ trong và xuất kết quả cho giáo viên, nhưng phải báo rõ không lưu bền. Khi cần khôi phục, chọn kho bền phù hợp môi trường và kiểm tra quyền truy cập. Không đưa danh tính học sinh hoặc tài liệu riêng vào log mặc định.

## 6. Kiểm duyệt và điều kiện dữ liệu

Giáo viên cần duyệt từng diễn giải, vị trí, tập đáp án thay thế, phản hồi và mức tiếng Anh. So khớp ID không xác nhận ý nghĩa. Không đưa L02–L04 hoặc nội dung cần nguồn ngoài vào đáp án. Chỉ mở cho học sinh khi đúng revision nội dung và build đã được duyệt, các nguồn có quyền sử dụng và kiểm tra dữ liệu đạt.

Nếu sửa câu hỏi, nguồn, tập đáp án hoặc phản hồi, tạo revision mới và yêu cầu duyệt lại. Đáp án cũ chỉ áp dụng cho attempt cũ. Bản xem trước của giáo viên có thể thử nháp nhưng không tạo điểm học sinh hoặc tự duyệt. Hồ sơ nguồn riêng ở phía giáo viên, không nằm trong artifact công khai.

Lượt đang chơi chỉ tiếp tục với snapshot đã ghim. Nếu bản đó bị thu hồi hoặc mất quyền truy cập, chặn lượt và báo lý do. Bản sửa được duyệt bắt đầu lượt mới. Khi người chơi tải lại, chỉ khôi phục nếu revision và quyền còn hợp lệ.

## 7. Tình huống biên và ca nghiệm thu

| Ca | Đầu vào hoặc thao tác | Kết quả mong đợi |
|---|---|---|
| T01 | H1 mixed + K01, H2 cultural + K05, H3 social_group + R01/R04, H4 folk_club + R07 | Mỗi hồ sơ 25, tổng 100, completed sau khi tiếp tục đủ bốn |
| T02 | H1 cultural + K01; sau đó sửa thành mixed + K01 | Lần đầu 0, lần hai đúng, điểm lần đầu vẫn 0 |
| T03 | H2 cultural + K06; H4 folk_club + R08 | Đều được chấp nhận, mỗi hồ sơ 25 nếu là lần đầu |
| T04 | H3 social_group + R03/R05 | 25. Đổi thứ tự hai ô thì mất 15 điểm liên kết; thiếu một ô thì không cho nộp |
| T05 | H1 mixed + K03 | 10 điểm lần đầu, gợi ý tìm tiêu chí. Sửa sang K01 hoàn thành, giữ 10 |
| T06 | H4 social + R07 | 0 điểm, không cho chuyển hồ sơ. Sau sửa đúng mới chuyển |
| T07 | Nhấn nộp hai lần với cùng eventId | Chỉ một sự kiện và một điểm lần đầu |
| T08 | Làm đúng H1, H2 được 10, H3 được 0, H4 đúng; sau đó sửa hết | Tổng 60, completed sau sửa. Làm lại tạo lượt mới với điểm 0 |
| T09 | Thiếu sourceId, trang, ID thẻ hoặc tập đáp án trỏ tới thẻ không có | Preflight blocked, không cho chơi/chấm, báo lỗi cho giáo viên |
| T10 | Nguồn chờ, chưa có quyền phân phối hoặc thiếu duyệt | Chỉ cho xem trước có nhãn nháp; không mở bản học sinh |
| T11 | Sửa đáp án sau khi duyệt hoặc đổi revision giữa lượt | Duyệt cũ hết hiệu lực cho bản mới. Lượt cũ giữ snapshot, bản mới tạo lượt mới |
| T12 | Lưu lỗi rồi gửi lại; tải lại trang cùng revision | Không nhân đôi điểm; khôi phục từ sự kiện đã lưu hoặc báo không thể khôi phục nếu chỉ xem thử |
| T13 | Thử thêm thẻ private hoặc đáp án audio chưa có nguồn | Không đưa vào bản công khai; yêu cầu sửa dữ liệu, không tự sinh đáp án |
| T14 | Bàn phím, màn hình điện thoại, thẻ văn bản dài | Mọi lựa chọn, phản hồi và nút tiếp tục dùng được, không che khuất hoặc tràn ngang |

## 8. Khả năng tích hợp Game-Anything

Có sẵn [Game API](../../harness/core/schemas/game-api.md#L1) với state, legalActions, step, reset và snapshot. [Investigation](../../modes/guided/templates/investigation/rules/domain.js#L55) có thao tác mở và nối nhưng [proof](../../modes/guided/templates/investigation/rules/domain.js#L46) dùng nguồn log và khoảng thời gian. [Materializer](../../modes/guided/templates/investigation/materialize.mjs#L119) có cấu hình cố định; [manifest](../../modes/guided/templates/investigation/template.json#L55) không khai báo contentBinding v1. Vì vậy không có bằng chứng G1 chạy bằng cách thay văn bản.

| Phương án để chủ dự án xem xét | Lợi ích | Chi phí và rủi ro |
|---|---|---|
| Adapter hoặc biến thể độc lập dựa trên mô hình Investigation | Tái dùng cách tổ chức mở và nối, tham khảo test biên | Phải viết luật đọc, tập đáp án và test mới. Cần chứng minh có thể tách khỏi đồng hồ mà không sửa template gốc |
| Game giáo dục độc lập theo hợp đồng runtime | Chủ động thiết kế bốn hồ sơ và giao diện; có thể khảo sát khả năng dùng [loadPackage](../../harness/core/runtime.mjs#L70) và [serve](../../harness/core/runtime.mjs#L172) | Cần tự làm phần hiển thị, lưu kết quả và kiểm chứng tương thích. Chưa xác minh đầy đủ các suite của harness cho kiểu chơi này |

Không chọn phương án trong nhiệm vụ này. D-008 cần chủ dự án xác nhận phạm vi template. [Mapping spike](../../education/spikes/unit-06/mapping.mjs#L88) chỉ có fixture tổng hợp và kiểm tra cấu trúc riêng. [Kiểm tra nguồn](../../harness/evaluation/rule-sources.mjs#L44) cần quote và file UTF-8 thật nếu dùng đường đó. Không tự sinh bằng chứng để qua kiểm tra.

Sau khi được duyệt phương án, triển khai theo thứ tự dữ liệu và test thuần, trạng thái và chấm, giao diện, lưu/khôi phục, kiểm thử tích hợp và duyệt giáo viên. Nếu dùng Game API, xác minh riêng các hành động hợp lệ, reset, snapshot, trạng thái kết thúc và yêu cầu idle của API. G1 không có đồng hồ đếm ngược nên cần kiểm tra mức phù hợp của hợp đồng trước khi cam kết.

## 9. Kiểm tra tài liệu

Kiểm tra Node đọc bốn tài liệu, kiểm tra 52 liên kết tương đối và giới hạn dòng của liên kết mã. Không có đích thiếu hoặc số dòng vượt tệp. Đối chiếu ma trận với bản đồ cho 56 ID, không thiếu hoặc thừa. Có bốn hồ sơ G1 và mười mục tiêu Unit 6. Lần kiểm tra đầu đặt sai phạm vi tìm mục tiêu, đã sửa phép kiểm tra và chạy lại trên toàn báo cáo.

`git diff --check` và `git diff --cached --check` kiểm tra khoảng trắng. Không chạy game hay browser vì nhiệm vụ chỉ sửa tài liệu. Không phát sinh lỗi môi trường trong kiểm tra tài liệu.
