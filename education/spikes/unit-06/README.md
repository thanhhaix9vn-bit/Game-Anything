# Unit 6 mapping spike

Spike độc lập dùng Node.js và dữ liệu tổng hợp. Không đọc sách, gọi AI, tạo game hay xuất bản. Fixture mô phỏng cấu trúc bản đồ Unit 6 bằng nội dung tự viết, không chứa trích đoạn sách.

## Chạy

```sh
node --test education/spikes/unit-06/mapping.test.mjs
```

`mapUnit6({ records, sources, idMap })` trả `knowledge` dạng bản nháp, `ruleSources`, `provenance` và `idMap`. Nếu không có rule phù hợp, `knowledge` là null. Dữ liệu sai làm hàm ném lỗi. Không sửa đầu vào.

Lần đầu có thể bỏ `idMap`. Lưu bảng trả về ở phía gọi và truyền lại trong các lần sau. ID U6 được giữ nguyên trong bảng, ID K được cấp theo thứ tự chữ cho các ID mới và không tái sử dụng ID đã xóa. Không bỏ bảng khi bổ sung dữ liệu vì việc cấp lại từ đầu có thể đổi ID.

## Nguồn và rà soát

- `textbook_evidence` là loại phát biểu, không phải chứng nhận. `textbook_page_reviewed` mô tả trạng thái do bên cung cấp khai báo. Bản nháp vẫn cần rà soát nguồn và giáo viên.
- `sourceReview` có status pending hoặc verified; verified cần reviewer và digest từ `recordDigest(record, source)`. `teacherReview` có status pending, approved hoặc rejected; approved cần reviewer và cùng digest. Digest đổi khi nội dung hoặc metadata nguồn đổi. Cờ confirmed chỉ phản ánh hai xác nhận được cung cấp, chưa xác thực danh tính hay kiểm tra tài liệu gốc.
- Nội dung nghe còn thiếu và dữ kiện cần nguồn ngoài bị loại khỏi rules. Các ID U6-L02, L03, L04 không thể được gắn lại nhãn đã rà soát trong spike này. Design inference chỉ ở sidecar, không thành rule sách.
- `buildPublicDraft(input, selectedIds)` chỉ trả bản nháp cho các ID được xác nhận và nguồn public dạng URL, không sao chép file hay sidecar. Chặn URL có thông tin đăng nhập, query hoặc fragment và chặn phụ thuộc bị bỏ sót. Nguồn private luôn bị chặn, kể cả khi đã duyệt. Bên gọi phải kiểm tra phân loại nguồn, quyền phân phối và nội dung trường văn bản trước khi sử dụng. Đây chưa phải cơ chế xác thực, phân quyền hoặc cổng phát hành hoàn chỉnh.
- Không sinh quote, đáp án nghe hay kết quả replay. `section` giữ vị trí trang kép và chi tiết; sidecar giữ cấu trúc vị trí. Nguồn và quote thực cần được kiểm tra riêng trước khi dùng bộ kiểm tra nguồn của Game-Anything.

## Giới hạn

Các kiểm tra trong module là kiểm tra cấu trúc và quy tắc riêng của spike. Chưa chạy trình xác thực JSON Schema đầy đủ; chưa kiểm tra sự tồn tại của file/URL, độ đúng ngữ nghĩa hoặc tương thích với game runtime. Không đưa sidecar hay nguồn private vào gói công khai. Xem [báo cáo triển khai](../../../docs/reports/UNIT_06_MAPPING_SPIKE_IMPLEMENTATION.md).
