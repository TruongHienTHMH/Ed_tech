# Lộ trình Refactor CMS sang Sanity (Milestones & Issues)

> **Nguyên tắc an toàn**:
> - Toàn bộ quá trình phát triển thực hiện trên các nhánh tách biệt (`feat/cms-01` → `feat/cms-05`), **không** sửa trực tiếp trên `main`.
> - **Leads vẫn 100% lưu về Google Sheets (`DataWithLy_Lead`)** và gửi Email cho Mentor thông qua `/api/leads`.
> - Sử dụng Feature Flag `CMS_PROVIDER=sheets | sanity` để có thể rollback tức thì về Google Sheets trong 1 giây.

---

## Issue #1 / Milestone 1: Khởi tạo Sanity Project, Studio & Bảo mật RBAC
- **Nhánh**: `feat/cms-01-sanity-studio`
- **Trạng thái**: ✅ Hoàn tất (Chờ Review)
- **Đầu việc**:
  - [x] Tạo nhánh `feat/cms-01-sanity-studio` từ `main`
  - [x] Cài đặt `sanity`, `next-sanity`, `@sanity/image-url`, `@portabletext/react`
  - [x] Thêm `cdn.sanity.io` vào `next.config.ts` (`images.remotePatterns`) và cấu hình tương thích React 19
  - [x] Cấu hình `sanity/env.ts`, `sanity.config.ts`, `sanity.cli.ts`
  - [x] Tạo route `app/studio/[[...tool]]/page.tsx` (kèm màn hình hướng dẫn nếu chưa điền `NEXT_PUBLIC_SANITY_PROJECT_ID`)
  - [x] Cập nhật `.env.example` với các biến môi trường Sanity & `CMS_PROVIDER`
- **Tiêu chí nghiệm thu (Acceptance Criteria)**:
  - `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` đều PASS 100%.
  - Khi điền `NEXT_PUBLIC_SANITY_PROJECT_ID` vào `.env.local`, truy cập `/studio` hiển thị màn hình đăng nhập Sanity Studio (OAuth).

---

## Issue #2 / Milestone 2: Thiết kế Sanity Schemas (Tái cấu trúc chuẩn UUID, Blog & Auto-Curriculum)
- **Nhánh**: `feat/cms-02-sanity-schemas`
- **Trạng thái**: ✅ Hoàn tất (Chờ Review & Test Postman)
- **Đầu việc**:
  - [x] Bỏ hoàn toàn trường `id` nhập tay trên tất cả Schemas (dùng `_id` UUID tự động của Sanity).
  - [x] `courses`: Bổ sung `total_sessions` và `sessions_per_week` (số buổi/tuần).
  - [x] `curriculum`: Thiết kế 1 Document/Khóa học + Custom Input `CurriculumSessionsInput` tự động đọc `total_sessions` & `sessions_per_week` từ `course`, tự chia tuần và sinh đúng `N` thẻ Buổi học (`week`, `day`, `sessionTitle`, `sessionDesc`, `subContent`), `start_date` nullable.
  - [x] `blog_categories` & `blog_posts`: Tách bảng danh mục (tạo mới ngay tại chỗ qua `+ Create`), bổ sung `thumbnail` riêng + `cover_image` (Hotspot), dùng `content_markdown` chuẩn Markdown và `author` reference tới `mentor_profiles`.
  - [x] Tinh gọn `student_projects`, `mentor_profiles`, `testimonials`, `packages_pricing`, `promotions`, `faqs`, `trust_metrics`, `settings` (Singleton).
  - [x] Cung cấp bộ Postman GROQ Query API (`GET https://<projectId>.api.sanity.io/v2025-01-01/data/query/production?query=...`) để kiểm thử đọc dữ liệu trực tiếp qua Postman.

---

## Issue #3 / Milestone 3: Di chuyển Dữ liệu (Data Migration) sang Sanity
- **Nhánh**: `feat/cms-03-data-migration`
- **Trạng thái**: 🟡 Đã tạo script (Chờ token & chạy migrate)
- **Đầu việc**:
  - [x] Viết script `scripts/migrate-to-sanity.mjs` (`npm run cms:migrate`) đọc dữ liệu chuẩn từ `database/seeders/snapshot.json`.
  - [x] Tự động upload ảnh tĩnh hiện có trong `public/` lên Sanity Asset CDN và đẩy toàn bộ 12 loại dữ liệu (`settings`, `mentor_profiles`, `blog_categories`, `blog_posts`, `courses`, `curriculum`, `packages_pricing`, `promotions`, `student_projects`, `testimonials`, `faqs`, `trust_metrics`) lên Sanity Dataset `production`.
  - [ ] Thêm `SANITY_API_WRITE_TOKEN` vào `.env.local` và chạy `npm run cms:migrate`.

---

## Issue #4 / Milestone 4: Xây dựng `SanityClient` Adapter & Feature Flag
- **Nhánh**: `feat/cms-04-fetcher-adapter`
- **Trạng thái**: ✅ Hoàn tất (Chờ Review)
- **Đầu việc**:
  - [x] Tạo `lib/cms/sanity-client.ts` (GROQ query gộp 12 bảng với `useCdn: false` + `@sanity/image-url` Hotspot/WebP + mapper về `lib/cms/types.ts`).
  - [x] Tạo `lib/cms/cms-provider.ts` tích hợp Feature Flag `CMS_PROVIDER=sanity | sheets` vào `ContentFetcher`, `CourseService`, `BlogService`, `MarketingService`.
  - [x] Hỗ trợ fallback tự động về `SheetsClient` / `snapshot.json` nếu Sanity chưa có dữ liệu hoặc mất kết nối (Zero White Screen).

---

## Issue #5 / Milestone 5: Bảo mật Webhook Revalidation, Kiểm thử Leads & Go-Live
- **Nhánh**: `feat/cms-05-webhook-qa`
- **Trạng thái**: ✅ Hoàn tất (Sẵn sàng Review & Merge vào `main`)
- **Đầu việc**:
  - [x] Cập nhật `app/api/revalidate/route.ts` xác thực chữ ký HMAC `SANITY_WEBHOOK_SECRET` qua `next-sanity/webhook` (`parseBody(..., true)` chống trễ cache) và giữ tương thích `?secret=REVALIDATION_SECRET`.
  - [x] Xác nhận toàn bộ luồng Leads (`/api/leads`) giữ nguyên 100% đẩy về **Google Sheets `DataWithLy_Lead`** & Email Mentor.
  - [x] Chạy kiểm thử toàn diện: `typecheck`, `lint`, `npm test`, `npm run build`.
- **Hướng dẫn Go-Live trên Vercel & Sanity Dashboard**:
  1. Trên **Vercel Project Settings → Environment Variables**, thêm:
     - `CMS_PROVIDER="sanity"` (đổi về `"sheets"` nếu cần rollback tức thì)
     - `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET="production"`, `NEXT_PUBLIC_SANITY_API_VERSION="2025-01-01"`
     - `SANITY_WEBHOOK_SECRET="<chuỗi_bí_mật_của_bạn>"`
  2. Trên **Sanity Manage → API → CORS origins**, thêm domain production (`https://datawithly.com` và preview domain) + tick **Allow credentials**.
  3. Trên **Sanity Manage → API → Webhooks → Create webhook**:
     - URL: `https://datawithly.com/api/revalidate`
     - Dataset: `production` | Trigger on: `Create`, `Update`, `Delete`
     - Secret: khớp với `SANITY_WEBHOOK_SECRET` trên Vercel.
