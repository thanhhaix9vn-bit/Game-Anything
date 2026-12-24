# Điều tra lỗi rule-sources trên Windows

## Môi trường và tái hiện

Nhánh tài liệu, nền `20be147442d2dc9677141546ffe20ef4da06555f`. Node v26.15.0 trên Windows trong môi trường Codex có thư mục tạm sandbox. Không sửa core hoặc test.

`node --test harness/cli/test/rule-sources.test.mjs` cho 1 đạt, 3 thất bại. Chạy lại cùng hai nhóm template cho 21 đạt, 3 thất bại trên tổng 24.

| Test | Quan sát và nguyên nhân |
|---|---|
| Versioned citations | Dòng 30 báo file `design/limits.csv` không đọc được qua checkRuleSources. Khi đổi TEMP/TMP sang thư mục workspace, bước này qua và test dừng ở dòng 33 do symlink EPERM. |
| Located evidence | Dừng ở symlink dòng 66 với EPERM trong cả hai vị trí tạm. Các kiểm tra nội dung trước đó đã chạy. Quyền tạo symlink phụ thuộc cấu hình Windows hoặc sandbox. |
| CLI independent review | CLI trả mã 2, báo `Expected a regular package file` tại dòng 97. Khi dùng TEMP/TMP trong workspace, test đạt. |

## Bằng chứng và phân loại

- [checkRuleSources](../../harness/evaluation/rule-sources.mjs#L150) bắt lỗi từ packageBytes và gộp thành thông báo file không đọc được. [packageBytes](../../harness/cli/lib/blind.mjs#L74) gọi [openPackageFile](../../harness/core/runtime.mjs#L131) với root từ `realpathSync`.
- Tại [runtime.mjs dòng 146](../../harness/core/runtime.mjs#L146), điều kiện so sánh chuỗi `await realpath(file) !== file` từ chối file thường khi hai API trả cách viết hoa khác nhau. Probe trong thư mục tạm sandbox quan sát `openai.codex_…` từ realpathSync và `OpenAI.Codex_…` từ fs.promises.realpath. Gọi trực tiếp openPackageFile trên file thường tái hiện lỗi. Đây là lỗi tương thích của phép so sánh đường dẫn với môi trường Windows đã thử.
- [sourceBytes](../../harness/evaluation/rule-sources.mjs#L28) dùng realpathSync nhất quán cho cả hai đường dẫn và kiểm tra lstat thư mục. Điều đó giải thích vì sao test thứ hai đi tới thao tác tạo symlink. Không suy rộng rằng mọi đường dẫn Windows đều gặp lỗi.
- EPERM xảy ra ở lời gọi `symlink` của test trước khi kiểm tra việc từ chối liên kết. Không có bằng chứng validator chấp nhận symlink. Chưa xác định quyền bị giới hạn bởi chính sách hệ điều hành hay sandbox cụ thể.
- Probe cho thấy `O_NOFOLLOW` và `O_NONBLOCK` không được khai báo trong constants của Node ở môi trường này. Cần đánh giá riêng bảo vệ reparse point và tranh chấp đường dẫn trên Windows.

## Hướng xử lý đề xuất

1. Đánh giá một thay đổi nhỏ ở hàm mở file để so sánh đường dẫn theo ngữ nghĩa hệ thống tệp, dùng canonical root nhất quán, giữ kiểm tra từng thành phần, từ chối link và file đặc biệt, xác minh identity của handle sau mở. Không chỉ bỏ phép kiểm tra hoặc chuyển toàn bộ đường dẫn thành chữ thường. Windows có thể có thư mục phân biệt hoa thường.
2. Bổ sung test đường dẫn khác kiểu chữ, link file/thư mục, reparse point và thay thế file trong lúc mở. Kiểm thử symlink thật trên máy có quyền phù hợp. Nếu môi trường không có quyền, báo điều kiện không thể chạy riêng cho test cần symlink, tránh coi kiểm tra bảo mật đã đạt.
3. Trên Linux/macOS, giữ quy tắc từ chối link và tính phân biệt hoa thường theo hệ thống tệp. Chạy hồi quy trên cả hai nền tảng và hệ thống tệp macOS không phân biệt hoa thường. Chưa chạy các nền tảng này.

## Lệnh kiểm tra

- `node --version` — v26.15.0.
- `node --test harness/cli/test/rule-sources.test.mjs` — 1 đạt, 3 thất bại.
- `$env:TEMP = (Get-Location).Path; $env:TMP = $env:TEMP; node --test harness/cli/test/rule-sources.test.mjs` — 2 đạt, 2 thất bại EPERM.
- Probe Node tạo rồi dọn thư mục tạm, so sánh `fs.realpathSync`, `fs.promises.realpath`, gọi `openPackageFile` trên file thường. Kết quả xác nhận khác biệt chữ hoa/thường và lỗi tại runtime.mjs:146.

Không sửa hay nới lỏng kiểm tra bảo mật. Việc sửa core cần được chủ dự án giao nhiệm vụ riêng.
