# Hướng dẫn đánh giá chuyển Learning Campaign v1 sang v2

**Trạng thái:** đề xuất và công cụ đánh giá ngoại tuyến. Không chạy chuyển đổi trên kho sản phẩm. Xem [v2 proposal](LEARNING_CAMPAIGN_CONTRACT_V2_PROPOSAL.md).

## 1. Nguyên tắc

Giữ nguyên schema và dữ liệu v1. Lưu bản gốc cùng định danh và hash byte của tệp trong vùng lưu trữ được phép. Hash trong công cụ thử tính trên JSON đã phân tích, vì vậy không thay thế hash byte gốc. Bản đọc v1 chỉ xử lý v1. Bản đọc v2 kiểm tra contractVersion và từ chối phiên bản chưa hỗ trợ. Không đổi nhãn v1 thành v2.

## 2. Phân loại

| Dữ liệu v1 | Xử lý đề xuất |
|---|---|
| Source, evidence, knowledge, objective, activity, campaign, arc, chapter, quest | Tạo node ứng viên từ ref và liên kết đã ghi. Giữ ID và revision. Bỏ reviewState khỏi body knowledge v2, giữ trạng thái gốc trong archive. Cần kiểm tra tham chiếu, provenance, quyền và duyệt mới. |
| Review, publication | Giữ nguyên bản legacy. Không suy ra head hoặc chuỗi supersession từ timestamp. Chỉ tạo review v2 sau xác nhận của người có thẩm quyền. |
| Attempt, score, evidence | Giữ bản legacy với mức tin cậy chưa xác minh. Không tạo VerifiedResult từ điểm hoặc trạng thái v1. Cần đối chiếu build, publication và rubric trước khi đề xuất bản ghi mới. |
| Progress, flags, checkpoint | Giữ snapshot legacy. Không suy ra cursor, lựa chọn, thứ tự hoặc run event từ danh sách completedQuestRefs. Nếu thiếu lịch sử, mở run mới hoặc cho xem bản legacy theo chính sách được duyệt. |
| Assessment | Giữ bản gốc và trạng thái legacy. Không suy ra head, quyền reviewer hoặc chuỗi sửa chấm. Cần xác nhận trước khi lập bản ghi v2. |

Không sửa các bản ghi gốc. Dữ liệu thiếu nguồn hoặc digest phải gắn nhãn legacy/unverified ở báo cáo chuyển đổi, đưa vào hàng chờ xác nhận hoặc từ chối chuyển. Không tự sinh lịch sử đã mất.

## 3. Công cụ thử

~~~text
node experiments/learning-campaign-contract-v2/migration.mjs docs/architecture/learning-campaign.fixture.json
~~~

Công cụ kiểm tra cấu trúc v1 bằng bộ kiểm tra keyword giới hạn, dựng node ứng viên và kiểm tra DAG. Nó trả báo cáo gồm sourceHash, candidateManifestHash, số node, danh sách cần duyệt và số bản ghi lịch sử chưa chuyển. Không ghi tệp hoặc phát hành. Kiểm tra trên fixture v1 cho 9 node ứng viên. Công cụ chưa xác nhận đầy đủ ngữ nghĩa v1, dependency khai báo đầy đủ, quyền hoặc tính đúng kiến thức.

## 4. Các bước khi được phê duyệt

1. Sao lưu bản gốc và xác nhận quyền truy cập, chính sách lưu giữ, phạm vi và người chịu trách nhiệm.
2. Kiểm tra schema và ngữ nghĩa v1, lập danh sách ID trùng, ref thiếu, nguồn không còn truy cập và revision mâu thuẫn.
3. Dựng node ứng viên, kiểm tra closure, digest artifact và liên kết trong nội dung. Đưa nội dung chưa đủ bằng chứng vào danh sách chờ.
4. Giáo viên rà soát và tạo quyết định mới. Phát hành snapshot v2 mới khi đủ điều kiện. Giữ publication và lịch sử v1 nguyên trạng.
5. Xuất báo cáo từng bản ghi với trạng thái chuyển được, cần xác nhận hoặc không thể chuyển cùng lý do. Đối chiếu số lượng và hash trước khi chuyển sang hệ thống đích.

Chính sách chuyển phiên đang chạy, xóa dữ liệu, lưu song song và khôi phục cần chủ dự án phê duyệt. Không tự động di chuyển người học sang publication mới.
