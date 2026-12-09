# Apps Script: form báo cáo "Thị trường IT Việt Nam 2026"

Backend của form tại `vntechies.dev/bao-cao/thi-truong-it-2026`: ghi một dòng vào tab
`Bao cao IT 2026`, gửi email kèm link trang tải cho người đăng ký, và báo cho đội ngũ.

- `bao-cao-it-2026.gs` — script.
- `bao-cao-it-2026.test.mjs` — `node --test scripts/apps-script/bao-cao-it-2026.test.mjs`

## Deploy

1. Mở (hoặc tạo) một Google Sheet → Extensions → Apps Script → dán toàn bộ file `.gs`.
   Nếu project đã có `doPost` khác, tạo một Sheet riêng: một project chỉ có một `doPost`.
2. Project Settings → Script Properties → thêm `NOTIFY_TO` = người nhận báo (cách nhau bằng dấu phẩy).
   Repo công khai nên không ghi địa chỉ ở đây. Không đặt thì báo về `info@vntechies.dev`.
3. Deploy → New deployment → Web app. Execute as: **Me**. Who has access: **Anyone**. Cấp quyền Sheets và Mail.
4. Copy URL `/exec`. URL nằm trong `leadEndpoint` của `data/itReport2026.js`, nên đổi deployment
   mới thì sửa file đó và merge. Biến `NEXT_PUBLIC_REPORT_LEAD_URL` là tùy chọn, dùng để ghi đè:
   đặt trong Cloudflare Pages → Settings → Environment variables rồi **build lại**
   (biến được đọc lúc build; không đặt thì dùng URL trong file).

   **Cảnh báo:** bản xem trước của Cloudflare cũng gửi về script thật. Gửi form trên bản xem
   trước sẽ ghi một dòng vào Sheet thật và gửi email thật. Chỉ thử bằng email của chính bạn.

5. Kiểm tra bằng email của chính bạn:

   ```sh
   curl -sL "<EXEC_URL>"   # → {"ok":true,"service":"bao-cao-it-2026"}
   curl -sL "<EXEC_URL>" -H "Content-Type: text/plain;charset=utf-8" \
     --data '{"form_name":"bao_cao_it_2026","email":"<email của bạn>","level":"Senior","track":"Data","utm_source":"test","website":""}'
   # → {"ok":true}
   ```

   Không thêm `-X POST` (curl sẽ POST lại vào trang redirect của Google).
   Sau đó kiểm tra: một dòng mới, một email cho người đăng ký, một email báo nội bộ.
   Gửi lại cùng email trong 10 phút trả `{"ok":true,"duplicate":true}` và không ghi thêm.

6. Sửa script: Deploy → Manage deployments → bút chì → Version: **New version**. URL giữ nguyên.

## Giới hạn

- Email gửi từ tài khoản đã deploy và tính vào hạn mức `MailApp` mỗi ngày
  (Gmail thường khoảng 100 người nhận/ngày, Workspace khoảng 1.500). Mỗi đăng ký tốn ít nhất 2 người nhận.
  Hết hạn mức thì dòng vẫn được ghi, chỉ email không gửi (xem Executions).
- Trần 1.000 dòng lưu mỗi ngày để chặn lạm dụng (`rate_limited`).
- Link trong email có `?tu=email` để người mở email trên thiết bị khác vẫn vào được trang tải.
- Khi endpoint trống, lỗi hoặc quá 15 giây, trang web vẫn đưa người đọc tới trang tải và gửi sự kiện
  GA4 `lead_submit_fallback`. **Thông tin của lượt đó không được lưu.**
