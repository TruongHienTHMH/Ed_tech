# PR #25: Refactor CMS sang Sanity CMS (5 Stages / Milestones) & UI Evidence

- **Branch tổng hợp để Review / Merge**: `feat/cms-05-webhook-qa` (chứa tuần tự toàn bộ 5 Stages từ `main`)
- **Base Branch**: `main` (`78e4106`)
- **Feature Flag an toàn**: `CMS_PROVIDER=sheets | sanity` (mặc định `sheets`, bật `sanity` để chuyển nguồn dữ liệu tức thì)
- **Cam kết bảo toàn Leads**: Luồng `/api/leads` **giữ nguyên 100%** đẩy về Google Sheets (`DataWithLy_Lead`) & gửi Email Mentor.

---

## 1. Tổng hợp Commits & Phạm vi từng Stage (Milestone)

| Stage | Nhánh Git | Commit | Nội dung chính |
| :--- | :--- | :--- | :--- |
| **Stage 1** | `feat/cms-01-sanity-studio` | `d8813b9` | Cài đặt `sanity@^6.25.0`, `next-sanity@^13.5.1`, `@sanity/image-url`, `@portabletext/react`; cấu hình `/studio` (`app/studio/[[...tool]]/`), `sanity.config.ts`, `sanity/env.ts`, `next.config.ts` (`cdn.sanity.io` + `turbopack: {}` + Webpack React 19 compat). |
| **Stage 2** | `feat/cms-02-sanity-schemas` | `5c9d45f` | Tái cấu trúc **12 Sanity Schemas** dùng `_id` UUID tự động (bỏ hoàn toàn trường `id` nhập tay): `blog_categories`, `blog_posts` (có `thumbnail` + `cover_image` Hotspot + `content_markdown` + `author` ref), `courses` (`total_sessions` + `sessions_per_week`), `curriculum` (1 Document/Khóa học gắn `CurriculumSessionsInput` tự chia tuần & sinh đúng `N` buổi học, `start_date` nullable), `packages_pricing`, `promotions`, `student_projects`, `testimonials`, `mentor_profiles`, `faqs`, `trust_metrics`, `settings` (Singleton). |
| **Stage 3** | `feat/cms-03-data-migration` | `ff9f362` | Viết script `scripts/migrate-to-sanity.mjs` (`npm run cms:migrate`) hỗ trợ `--dry-run`, tự động upload ảnh local từ `public/` lên Sanity Asset CDN và upsert idempotent 42 documents lên Dataset `production`. |
| **Stage 4** | `feat/cms-04-fetcher-adapter` | `896aae0` | Tạo `lib/cms/sanity-client.ts` (1 GROQ query gộp 12 bảng với `useCdn: false`, `@sanity/image-url` WebP/AVIF, tự fallback về `SheetsClient` / `snapshot.json`), tạo `lib/cms/cms-provider.ts` và đấu nối vào `ContentFetcher`, `CourseService`, `BlogService`, `MarketingService`. |
| **Stage 5** | `feat/cms-05-webhook-qa` | *(Commit cuối)* | Nâng cấp `app/api/revalidate/route.ts` xác thực HMAC Sanity Webhook (`parseBody(..., true)`), `revalidateTag(..., { expire: 0 })` + `forceRefresh` `cache: "no-store"` xóa cache tức thì; bổ sung render ảnh Markdown `![alt](url)` vào `components/blog/BlogMarkdownRenderer.tsx`; cấu hình `structureTool({ structure })` trong `sanity.config.ts`. |

---

## 2. Kiến trúc Bảo mật & Phân quyền (Auth / Author)

1. **Sanity Studio (`/studio`)**:
   - Bảo vệ bởi OAuth 2.0 (Google / GitHub / Email) và danh sách Members trong `sanity.io/manage`.
   - Phân quyền rõ ràng: `Administrator` (Toàn quyền + Token/Webhook), `Editor` (Viết Blog, sửa Khóa học, Publish — không thấy Token/cấu hình), `Viewer` (Chỉ xem).
   - `export { metadata } from "next-sanity/studio"` tự động gắn `noindex` để Google không index trang quản trị.
2. **Tách biệt Secrets**:
   - `SANITY_API_WRITE_TOKEN` chỉ dùng cho script migration ở local, **không đưa lên Vercel**.
   - `SANITY_WEBHOOK_SECRET` và `REVALIDATION_SECRET` chỉ nằm ở Server-side.
3. **Leads Protection**:
   - Form đăng ký tư vấn đi qua `/api/leads` (Rate limit 3 req/phút/IP + Honeypot + Validator) -> lưu thẳng về Google Sheets & Email Mentor, không đi qua Sanity.

---

## 3. UI & Functional Evidence Checklist (Từng Stage)

### Stage 1 — Sanity Studio & Tương thích Next.js 16
- [x] `npm run dev` (Turbopack) và `npm run build` (`--webpack`) đều chạy không lỗi.
- [x] Route `/studio` (`http://localhost:3000/studio`) hiển thị giao diện đăng nhập & quản trị **LYDATA CMS Studio**.

### Stage 2 — 12 Schemas & Auto-Curriculum Generator
- [x] **Sidebar Studio (`sanity/structure.ts`)**: Ghim `⚙️ System Settings (Cài đặt chung)` ở trên cùng dạng Singleton, nhóm tách bạch Blog, Courses & Marketing.
- [x] **Blog Posts**: Có riêng `thumbnail` (Hotspot), `cover_image` (Hotspot), `category` (chọn hoặc bấm `+ Create` tự lưu danh mục mới), `content_markdown` (hỗ trợ `![alt](url)`), `author` (chọn từ Mentor).
- [x] **Curriculum (`CurriculumSessionsInput.tsx`)**: Chọn Khóa học -> Tự đọc `total_sessions` & `sessions_per_week` -> Bấm nút `⚡ Tự động tạo N buổi (M tuần)` -> Sinh đúng `N` buổi học chia sẵn theo Tuần 1..K với 3 ô cốt lõi (`sessionTitle`, `sessionDesc`, `subContent`).
- [x] **Postman GROQ API**: Đọc được JSON dữ liệu đã Publish qua `GET https://<PROJECT_ID>.api.sanity.io/v2025-01-01/data/query/production?query=...`.

### Stage 3 — Data Migration
- [x] `node scripts/migrate-to-sanity.mjs --dry-run` xác nhận map hợp lệ 100% **42 documents** (1 settings, 1 mentor, 3 blog_categories, 3 blog_posts, 3 courses, 3 curriculum plans / 53 sessions, 3 packages, 2 promotions, 9 student_projects, 6 testimonials, 4 faqs, 4 trust_metrics).

### Stage 4 — Website Adapter & Feature Flag
- [x] Khi `CMS_PROVIDER="sanity"`, trang chủ `/`, `/about`, `/courses/[slug]`, `/blog`, `/blog/[slug]` render đầy đủ dữ liệu từ Sanity.
- [x] Khi `CMS_PROVIDER="sheets"` hoặc mất kết nối Sanity, hệ thống tự fallback an toàn (Zero White Screen).

### Stage 5 — Instant Revalidate & Blog Markdown Images
- [x] `POST /api/revalidate?secret=...` (hoặc Sanity Webhook HMAC) ép `client.fetch` chạy `{ cache: "no-store" }`, xóa `LRUCacheManager`, và gọi `revalidateTag(..., { expire: 0 })` -> F5 `localhost:3000` thấy dữ liệu mới ngay lập tức.
- [x] `BlogMarkdownRenderer.tsx` render mượt ảnh `![alt](url)` (tự chuyển link Google Drive sang link ảnh trực tiếp, chặn URI độc hại, hiển thị `figcaption`).

---

## 4. Kết quả Kiểm thử Tự động (Automated Gates)

- `npm run typecheck` (`tsc --noEmit`): **PASS (0 errors)**
- `npm run lint` (`eslint`): **PASS (0 errors)**
- `npm test` (GAS QA, Course/Blog Column Alignment, Lead Validation, Rate Limiter BR-09, Email Notification): **PASS 100%**
- `npm run build` (`next build --webpack`): **PASS (20/20 static pages + `/studio/[[...tool]]` + API routes)**
