# Quyết định: đăng ký khóa học qua Google Form

- **Ngày:** 2026-12-01
- **Người quyết định:** Khách hàng
- **Lý do:** luồng nhận lead qua Apps Script gặp vấn đề lớn.

## Thay đổi
- Mọi nút đăng ký / tư vấn mở Google Form (`lib/registration.ts`).
- Gỡ form trên web, `/api/leads`, lead service, rate limiter và mã Apps Script lead. Mã cũ còn trong lịch sử git.
- Website không còn thu thập hay lưu thông tin học viên.

## Hệ quả
- UTM / click ID không đi kèm đăng ký. GTM chỉ ghi sự kiện `click_register`, không còn `generate_lead`.
- Các tài liệu mô tả M04 Lead Capture không còn đúng với hiện trạng.
- CMS (Sanity, dự phòng Google Sheets) không thay đổi.
