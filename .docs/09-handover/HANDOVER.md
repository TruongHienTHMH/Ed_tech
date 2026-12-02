# Tài liệu bàn giao website LYDATA (DataWithLy)

- **Ngày bàn giao:** 2026-12-02
- **Phiên bản:** nhánh `main` từ commit `571638c` trở đi
- **Dành cho:** chị Ly và đội vận hành (phần **Làm gì**), đội kỹ thuật tiếp quản (phần **Chi tiết kỹ thuật**)

> **Không ghi mật khẩu, token hay secret vào tài liệu này** (repo đang công khai).
> Tài liệu chỉ ghi *tên* biến và *nơi lấy*; giá trị được bàn giao riêng qua trình quản lý mật khẩu.

---

## 0. Thông tin chung

| Hạng mục | Địa chỉ | Ghi chú |
|---|---|---|
| Website production | https://datawithly.com | TODO: xác nhận tên miền chính thức |
| Sanity Studio (soạn nội dung) | https://datawithly.com/studio | Đăng nhập bằng tài khoản Sanity được mời |
| Sanity Manage (cấu hình dự án) | https://www.sanity.io/manage | Project ID `cv4mjxrb` |
| Vercel (hosting) | TODO: link project | Biến môi trường, deploy, tên miền |
| Mã nguồn | https://github.com/TruongHienTHMH/Ed_tech | Nhánh chính `main` |
| Google Form đăng ký | [Mở form](https://docs.google.com/forms/d/e/1FAIpQLSdcTWVjB3MIB9KFnZneHqHqNEgp9ylkJiS-JW4E3riMJ2MkEQ/viewform?usp=send_form) | Nơi học viên đăng ký khóa học |
| Sheet câu trả lời của Form | TODO: link | Tạo trong tab "Câu trả lời" của Form |

| Vai trò | Người liên hệ |
|---|---|
| Chủ dự án | TODO |
| Kỹ thuật | TODO |

---

## 1. Tổng quan hệ thống

```
Chị Ly sửa nội dung trong Sanity Studio
        │ Publish
        ▼
Sanity (dataset "production") ──webhook──► /api/revalidate ──► làm mới trang
        │                                                        │
        └────────────── Next.js trên Vercel đọc nội dung ◄───────┘
                                   │
                             Người xem website
                                   │ bấm "Đăng ký"
                                   ▼
                     Google Form  ──►  Sheet câu trả lời
```

- **Sanity** là nguồn nội dung chính.
- **Google Form** nhận đăng ký. Website **không** thu thập hay lưu thông tin học viên (quyết định ngày 2026-12-01).
- **Google Sheets CMS** chỉ còn là phương án dự phòng khi Sanity gặp sự cố (mục 3.2).

---

## 2. Sanity CMS

### 2.1 Truy cập và phân quyền
**Làm gì**
1. Vào Sanity Manage → chọn dự án → **Members** → **Invite** để mời thêm người.
2. Người soạn nội dung chọn vai trò **Editor**; chỉ người quản trị dùng **Administrator**.
3. Mở Studio ở `/studio` trên website và đăng nhập bằng đúng tài khoản được mời.

### 2.2 Các loại nội dung và nơi hiển thị

| Mục trong Studio | Hiển thị ở đâu trên web | Trường bắt buộc |
|---|---|---|
| ⚙️ System Settings | Footer, nút liên hệ nổi (Zalo, Facebook, Instagram), trang Giới thiệu | — |
| 📝 Blog Posts | `/blog`, trang bài viết, khối Blog ở trang chủ | Tiêu đề, slug, danh mục, nội dung Markdown |
| 🏷️ Blog Categories | Tab lọc ở `/blog` | Tên, slug |
| 🎓 Courses | Trang chủ, menu Khóa học, trang khóa học, thẻ khóa lẻ ở khối giá | Tên, slug, học phí, tổng số buổi, số buổi/tuần, đối tượng, kết quả đầu ra, yêu cầu đầu vào |
| 📚 Curriculum | Mục lộ trình theo tuần ở trang khóa học | Khóa học, từng buổi (tuần, buổi số, tiêu đề) |
| 💎 Packages & Pricing | Khối "Đầu tư thông minh cho sự nghiệp" ở trang chủ | Tên, slug, giá bán > 0, khóa combo, các khóa lẻ |
| 🚀 Student Projects | Khối Dự án học viên ở trang chủ | — |
| ⭐ Testimonials | Khối Đánh giá ở trang chủ | Tên, nội dung, điểm |
| 👤 Mentor Profiles | Tác giả bài blog (tên, ảnh) | Tên |
| ❓ FAQs | Mục câu hỏi thường gặp ở trang khóa học | Nhóm, câu hỏi, câu trả lời |
| 🎁 Promotions | Chưa hiển thị trên web | — |
| 📊 Trust Metrics | Chưa hiển thị trên web | — |

### 2.3 Quy tắc nhập quan trọng
- **Bấm Publish.** Bản nháp (Draft) không xuất hiện trên website.
- **Ẩn thay vì xoá:** tắt "Hiển thị / Đang mở bán" để gỡ nội dung khỏi web mà vẫn giữ lại.
- **Gói combo:** chọn Loại gói = Combo, Khóa học combo, Các khóa lẻ, nhập Giá bán. Giá gốc và mức tiết kiệm **tự tính** từ học phí các khóa lẻ. Thiếu một trong các trường này thì **khối giá bị ẩn**.
- **Thứ tự** hiển thị theo trường "Thứ tự sắp xếp" (số nhỏ đứng trước). Thứ tự hai khóa lẻ trong khối giá theo thứ tự trong danh sách "Các khóa lẻ".
- **Đổi giá khóa học** cũng phải sửa tay trong Google Form (mục 3.1).
- **Ảnh:** dùng ảnh ngang, dưới 2 MB; kéo điểm nhấn (hotspot) vào phần quan trọng của ảnh.

### 2.4 Cấu hình dự án (Sanity Manage)
**Chi tiết kỹ thuật**

| Mục | Giá trị / cách cấu hình |
|---|---|
| Project ID | `cv4mjxrb` |
| Dataset | `production` (website và Studio dùng chung, **sửa là có hiệu lực thật**) |
| API version | `2025-01-01` |
| CORS origins (API → CORS) | Domain production, domain preview Vercel và `http://localhost:3000`; bật **Allow credentials** |
| API tokens (API → Tokens) | Token đọc: chỉ cần khi dataset để riêng tư. Token ghi: chỉ dùng cho script nhập dữ liệu, **không đặt trên Vercel** |
| Webhook (API → Webhooks) | URL `https://<domain>/api/revalidate`, dataset `production`, trigger Create/Update/Delete, Secret trùng `SANITY_WEBHOOK_SECRET` |

Webhook được xác thực bằng chữ ký HMAC trong `app/api/revalidate/route.ts`.

### 2.5 Cảnh báo
- **Không chạy** `npm run cms:migrate`: lệnh ghi đè (`createOrReplace`) toàn bộ nội dung từ `database/seeders/snapshot.json`, làm mất chỉnh sửa trong Studio.

### 2.6 Bản đồ file code (để tự cấu hình)
Mỗi loại nội dung đi qua 5 lớp. Muốn thêm hay đổi một trường, thường phải sửa **đủ 5 lớp theo thứ tự**.

| Lớp | File | Vai trò |
|---|---|---|
| 1. Schema | `sanity/schemaTypes/<loại>.ts` | Trường hiển thị trong Studio: tên, nhãn, kiểu, bắt buộc |
| 2. Truy vấn | `lib/cms/sanity-client.ts`, hằng `COMBINED_GROQ_QUERY` | Lấy những trường nào từ Sanity |
| 3. Chuyển đổi | `lib/cms/sanity-client.ts`, các khối `raw.<loại>.map(...)` | Đổi `snake_case` → `camelCase`, giá trị mặc định |
| 4. Kiểu dữ liệu | `lib/cms/types.ts` | Kiểu TypeScript dùng chung |
| 5. Giao diện | `components/...`, `app/...` | Nơi hiển thị trên web |

| Loại nội dung | Schema | Kiểu | Giao diện chính |
|---|---|---|---|
| Khóa học | `course.ts` | `Course` | `components/home/CoursesSection.tsx`, `components/course/*`, `app/courses/[slug]/page.tsx` |
| Lộ trình | `curriculumModule.ts` | `CurriculumModule` | `components/course/CourseFigmaWeekAccordion.tsx` |
| Gói combo | `packagePricing.ts` | `PackagePricing` | `components/home/ComboPricingSection.tsx`, `lib/pricing/combo-pricing.ts` |
| Blog | `blogPost.ts`, `blogCategory.ts` | `BlogPost` | `components/blog/*`, `components/home/BlogSection.tsx`, `app/blog/**` |
| Dự án học viên | `studentProject.ts` | `StudentProject` | `components/home/StudentProjectsSection.tsx` |
| Đánh giá | `testimonial.ts` | `Testimonial` | `components/home/TestimonialsSection.tsx` |
| FAQ | `faq.ts` | `FAQ` | `components/course/CourseFaq.tsx` |
| Cài đặt chung | `settings.ts` | `SystemSettings` | `components/layout/Footer.tsx`, `components/layout/FloatingCta.tsx` |

**Nội dung viết cứng trong code** (không sửa được trong Studio):

| Nội dung | File |
|---|---|
| Liên kết mạng xã hội, câu chào trang Giới thiệu | `components/about/AboutHero.tsx` |
| Kinh nghiệm, giải thưởng | `components/about/AboutExperience.tsx` |
| Câu chuyện founder, dòng thời gian | `components/about/AboutFounder.tsx` |
| Giá trị đào tạo | `components/about/AboutCoreValues.tsx` |
| Tiêu đề, lộ trình 4 giai đoạn ở đầu trang chủ | `components/home/HeroSection.tsx` |
| Tiêu đề và 4 ý so sánh ở khối giá | `components/home/ComboPricingSection.tsx` |
| "Điểm nổi bật" trang khóa học | `components/course/CourseFigmaHighlights.tsx` |
| Mục menu | `components/layout/Navbar.tsx` |
| Link Community | `components/home/CommunitySection.tsx` |
| Banner khóa học trong bài blog | `components/blog/BlogRelatedCourseBanner.tsx` |
| Link Google Form | `lib/registration.ts` |
| Ảnh mã QR Zalo | `public/assets/mentor/qr-zalo.jpg` |

### 2.7 Ví dụ từng bước

#### a. Đổi nhãn "Tiêu đề bài viết" trong Studio
Chỉ đổi phần hiển thị trong Studio, **không ảnh hưởng dữ liệu**.

```ts
// sanity/schemaTypes/blogPost.ts
defineField({
  name: "title",               // KHÔNG đổi: đây là tên trường lưu dữ liệu
  title: "Tiêu đề hiển thị",   // đổi nhãn tại đây
  type: "string",
  validation: (rule) => rule.required().max(120),
}),
```

#### b. Thêm trường mới: "Tiêu đề SEO" cho bài blog
Mục tiêu: nếu nhập Tiêu đề SEO thì tab trình duyệt và Google dùng tiêu đề này thay cho tiêu đề bài.

1. **Schema** (`sanity/schemaTypes/blogPost.ts`), thêm vào `fields` ngay sau trường `title`:
   ```ts
   defineField({
     name: "seo_title",
     title: "Tiêu đề SEO (tùy chọn)",
     type: "string",
     description: "Để trống sẽ dùng Tiêu đề bài viết.",
     validation: (rule) => rule.max(60),
   }),
   ```
2. **Truy vấn** (`lib/cms/sanity-client.ts`, khối `"blogs"` trong `COMBINED_GROQ_QUERY`):
   ```diff
      _id,
      title,
   +  seo_title,
   ```
3. **Chuyển đổi** (cùng file, trong `raw.blogs.map`):
   ```diff
      title: String(b.title || ""),
   +  seoTitle: b.seo_title ? String(b.seo_title) : undefined,
   ```
4. **Kiểu** (`lib/cms/types.ts`, `interface BlogPost`):
   ```diff
      title: string;
   +  seoTitle?: string;
   ```
5. **Giao diện** (`app/blog/[slug]/page.tsx`, hàm `generateMetadata`):
   ```diff
   -  title: `${post.title} | DataWithLy Blog`,
   +  title: `${post.seoTitle || post.title} | DataWithLy Blog`,
   ```
6. **Kiểm tra:** chạy local (mục 5), mở Studio, nhập Tiêu đề SEO cho một bài, Publish, mở bài và xem tiêu đề tab trình duyệt. Chạy `npm run typecheck`.
7. **Đưa lên production:** tạo PR → merge → Vercel tự deploy. Studio nằm trong website nên trường mới xuất hiện trong Studio cùng lúc.

#### c. Đổi tên một trường đã có dữ liệu (ví dụ `title` → `headline`)
Dữ liệu cũ **không tự chuyển** sang tên mới: đổi `name:` sẽ làm mất nội dung hiển thị.
- Cách an toàn: chỉ đổi nhãn (ví dụ a).
- Nếu bắt buộc đổi tên: thêm trường mới → chép dữ liệu bằng [Sanity migration](https://www.sanity.io/docs/schema-and-content-migrations) → cập nhật 5 lớp → kiểm tra → mới xoá trường cũ.

#### d. Sửa nội dung viết cứng
Ví dụ đổi tiêu đề "Đầu tư thông minh cho sự nghiệp": tìm chuỗi trong `components/home/ComboPricingSection.tsx`, sửa, chạy local kiểm tra, rồi tạo PR. Không cần đổi Sanity.

> Nếu cần trường mới hoạt động cả khi chạy chế độ Google Sheets dự phòng, sửa thêm phần đọc dữ liệu trong `lib/cms/sheets-client.ts`.

---

## 3. Google Form và Google Sheets

### 3.1 Google Form đăng ký khóa học
**Làm gì**
1. **Liên kết Sheet câu trả lời:** trong Form → tab **Câu trả lời** → biểu tượng Sheets → tạo bảng tính mới.
2. **Bật thông báo:** tab Câu trả lời → ⋮ → **Nhận thông báo qua email về các câu trả lời mới**. Nếu không bật, đội tư vấn sẽ không biết có đăng ký mới.
3. **Giá và số buổi trong Form viết tay.** Khi đổi học phí hay số buổi trên Sanity, sửa lại câu hỏi "Bạn chọn khóa học nào?" trong Form.
4. Cấp quyền chỉnh sửa Form cho ít nhất 2 người để không mất quyền truy cập.

**Chi tiết kỹ thuật**
- Mọi nút đăng ký trên web gọi `openRegistrationForm()` trong `lib/registration.ts`. Đổi Form thì chỉ sửa hằng `REGISTRATION_FORM_URL`.
- Mỗi lần bấm, GTM ghi sự kiện `click_register` (vị trí nút, khóa học). Website không biết người dùng đã gửi Form hay chưa và không truyền UTM sang Form.

### 3.2 Google Sheets CMS dự phòng
Chỉ dùng khi Sanity gặp sự cố kéo dài.
- **Bật:** đặt `CMS_PROVIDER=sheets` trên Vercel rồi redeploy. **Tắt:** đặt lại `sanity`.
- Nội dung đọc qua Apps Script CMS (`apps-script/cms/`), cần `GOOGLE_APPS_SCRIPT_CMS_URL` và `GOOGLE_APPS_SCRIPT_CMS_SECRET`.
- Secret phía Google lưu trong **Script Properties** (`SHARED_SECRET`), đặt qua menu `🚀 DataWithLy CMS → 🔐 Cài Đặt Mã Secret`.
- Cập nhật mã Apps Script: `npm run push:cms` (cần `.clasp.content.json` và đăng nhập `clasp`).
- **Dữ liệu Sheets không tự đồng bộ với Sanity.** Khi chuyển sang Sheets, nội dung có thể cũ hơn.
- Khi Sanity lỗi hoặc chưa có khóa học nào, website tự rơi về Sheets, rồi về dữ liệu mẫu trong code, nên không bị trắng trang.

### 3.3 Hệ thống nhận lead cũ (đã ngừng)
- Form trên web, `/api/leads` và Apps Script nhận lead đã được gỡ khỏi mã nguồn.
- [ ] Tắt bản deploy Apps Script nhận lead cũ (Apps Script → Deploy → Manage deployments → Archive).
- [ ] Xuất và lưu trữ dữ liệu lead cũ trong Sheet trước khi dọn.

### 3.4 Cảnh báo
- **Không chạy** `npm run db:seed` hay `npm run ci` trên máy có `.env.local` thật: lệnh gửi dữ liệu mẫu **ghi đè Sheet CMS**.

---

## 4. Kết nối Vercel và Sanity

### 4.1 Biến môi trường
Vercel → Project → **Settings → Environment Variables**. Mẫu đầy đủ ở `.env.example`.

| Tên biến | Bắt buộc | Môi trường | Dùng cho | Lấy ở đâu |
|---|---|---|---|---|
| `CMS_PROVIDER` | Có | Prod, Preview | `sanity` hoặc `sheets` (mục 3.2) | Tự đặt |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Có | Tất cả | Kết nối Sanity | Sanity Manage (`cv4mjxrb`) |
| `NEXT_PUBLIC_SANITY_DATASET` | Có | Tất cả | `production` | Sanity Manage |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Có | Tất cả | `2025-01-01` | Cố định |
| `SANITY_WEBHOOK_SECRET` | Có | Prod | Xác thực webhook làm mới nội dung | Tự tạo, nhập trùng ở webhook Sanity |
| `REVALIDATION_SECRET` | Có | Prod, Preview | Làm mới thủ công / từ Google Sheets | Tự tạo |
| `ADMIN_SECRET` | Có | Prod, Preview | API quản trị (`/api/cms/*`, `/api/storage/upload`); thiếu thì các API này luôn trả 401 | Tự tạo: `openssl rand -hex 32` |
| `NEXT_PUBLIC_APP_URL` | Nên có | Prod | Đường dẫn tuyệt đối | Domain production |
| `NEXT_PUBLIC_GTM_ID` | Tùy chọn | Prod | Google Tag Manager | GTM |
| `SANITY_API_READ_TOKEN` | Tùy chọn | Prod | Chỉ khi dataset riêng tư | Sanity Manage → Tokens |
| `GOOGLE_APPS_SCRIPT_CMS_URL`, `GOOGLE_APPS_SCRIPT_CMS_SECRET` | Khi dùng Sheets | Prod | CMS dự phòng | Apps Script → Deploy |
| `STORAGE_PROVIDER`, `CLOUDFLARE_*` | Tùy chọn | Prod | API upload ảnh | Cloudflare R2 |

Không cần trên Vercel: `SANITY_API_WRITE_TOKEN` (chỉ dùng cho script trên máy).
Có thể xoá: `GOOGLE_APPS_SCRIPT_LEADS_URL`, `GOOGLE_APPS_SCRIPT_LEADS_SECRET`, `LEADS_SPREADSHEET_ID` (hệ thống lead cũ).

### 4.2 Lưu ý vận hành
- **Đổi biến môi trường xong phải Redeploy** thì mới có hiệu lực.
- Nội dung mới lên web gần như ngay khi Publish (nhờ webhook). Nếu webhook lỗi, trang tự làm mới sau tối đa khoảng **5 phút**.
- Tên miền: Vercel → Settings → Domains. Khi đổi domain, cập nhật URL webhook và CORS trên Sanity.

---

## 5. Chạy và demo trên máy local

### 5.1 Chuẩn bị
- Node.js **20.9 trở lên** (CI dùng Node 20), npm, Git.
```bash
git clone https://github.com/TruongHienTHMH/Ed_tech.git
```
```bash
cd Ed_tech && npm ci
```
```bash
cp .env.example .env.local
```

### 5.2 Biến cho `.env.local`

| Mục đích | Biến cần điền |
|---|---|
| Chỉ xem giao diện (dữ liệu mẫu, không cần mạng tới CMS) | Để trống tất cả; xoá giá trị mẫu của `GOOGLE_APPS_SCRIPT_*` |
| Demo với nội dung thật từ Sanity | `CMS_PROVIDER="sanity"`, `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION` |
| Thử API quản trị | Thêm `ADMIN_SECRET` |

Giá trị secret xin từ người giữ trình quản lý mật khẩu; **không commit** `.env.local`.

### 5.3 Lệnh thường dùng
| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy thử ở http://localhost:3000 |
| `npm run build` rồi `npm run start` | Chạy bản production trên máy |
| `npm run typecheck` | Kiểm tra kiểu |
| `npm run lint` | Kiểm tra chuẩn code |
| `npm test` | Chạy test (không gọi mạng) |

Studio trên máy: http://localhost:3000/studio (cần `localhost:3000` trong CORS của Sanity).
**Lưu ý:** Studio trên máy vẫn sửa vào dataset `production` thật.

### 5.4 Kịch bản demo (khoảng 5 phút)
1. Trang chủ: khối khóa học, khối giá combo (giá gốc gạch ngang, mức tiết kiệm).
2. Trang một khóa học: mô tả, đối tượng, kết quả, lộ trình theo tuần, FAQ.
3. Bấm "Đăng kí ngay": mở Google Form ở tab mới.
4. Trang Giới thiệu: bấm icon Zalo → hiện mã QR.
5. Trong Studio: đổi một câu FAQ → Publish → tải lại trang khóa học.

### 5.5 Không chạy khi demo
`npm run cms:migrate`, `npm run db:seed`, `npm run db:fresh`, `npm run ci`, `npm run push:cms`.

---

## 6. Vận hành hằng ngày

| Việc | Cách làm |
|---|---|
| Đổi học phí | Studio → Courses → sửa "Học phí ưu đãi" → Publish. Đổi giá combo ở Packages & Pricing. **Sửa cả Google Form.** |
| Thêm khóa học | Courses → Create (điền đủ trường bắt buộc) → Publish → Curriculum → Create, chọn khóa học; hệ thống tự tạo số buổi theo "Tổng số buổi" |
| Đăng bài blog | Blog Posts → Create → chọn danh mục (hoặc tạo mới) và tác giả → ảnh thumbnail → nội dung Markdown → Publish |
| Ẩn nội dung | Tắt "Hiển thị" → Publish |
| Cập nhật FAQ, đánh giá, dự án học viên | Sửa trong mục tương ứng → Publish |
| Đổi hotline, Zalo, mạng xã hội | System Settings → Publish. Ảnh mã QR Zalo và liên kết ở trang Giới thiệu cần sửa code (mục 2.6) |
| Xử lý đăng ký mới | Mở Sheet câu trả lời của Form; liên hệ học viên qua số điện thoại/Zalo đã đăng ký |

---

## 7. Sự cố thường gặp

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Khối giá combo biến mất | Gói combo thiếu loại gói, khóa combo, khóa lẻ hoặc giá bán | Kiểm tra gói combo (mục 2.3), Publish |
| Sửa rồi nhưng web chưa đổi | Chưa Publish, hoặc webhook lỗi | Publish; đợi tối đa 5 phút; kiểm tra webhook (Sanity Manage → Webhooks → lịch sử) |
| Studio không đăng nhập được | Domain chưa có trong CORS hoặc tài khoản chưa được mời | Thêm CORS (mục 2.4), mời thành viên |
| Ảnh không hiện | Ảnh chưa tải xong lên Sanity, hoặc ảnh quá lớn | Tải lại ảnh, giảm dung lượng |
| API quản trị trả 401 | Thiếu `ADMIN_SECRET` hoặc gửi sai | Đặt biến trên Vercel, redeploy |
| Không nhận được đăng ký | Chưa bật thông báo email của Form | Mục 3.1 |

---

## 8. Checklist chuyển giao quyền sở hữu

- [ ] **GitHub:** chuyển repo cho chủ dự án hoặc thêm làm Admin; cân nhắc chuyển sang **private**.
- [ ] **Vercel:** chuyển project sang team của chủ dự án; dùng gói **Pro** (gói Hobby chỉ cho mục đích phi thương mại).
- [ ] **Sanity:** chủ dự án là Administrator; gỡ tài khoản không còn tham gia.
- [ ] **Google:** chủ dự án sở hữu Google Form, Sheet câu trả lời, Sheet CMS và Apps Script CMS.
- [ ] **Tên miền / DNS:** tài khoản đăng ký tên miền đứng tên chủ dự án.
- [ ] **GTM / GA4:** chuyển quyền quản trị; dùng `click_register` làm sự kiện chuyển đổi.
- [ ] **Đổi toàn bộ secret** sau bàn giao: `ADMIN_SECRET`, `REVALIDATION_SECRET`, `SANITY_WEBHOOK_SECRET`, token Sanity, secret Apps Script. Cập nhật lại trên Vercel, Sanity, Script Properties rồi redeploy.
- [ ] Lưu toàn bộ giá trị vào trình quản lý mật khẩu dùng chung.

---

## 9. Phụ lục
- Quyết định chuyển sang Google Form: [decision-2026-12-01-google-form.md](../08-project/decision-2026-12-01-google-form.md)
- Lộ trình chuyển CMS sang Sanity: [MILESTONES.md](../10-cms-migration/MILESTONES.md)
- Tài liệu kiến trúc: [07-architecture](../07-architecture/README.md)
- Tài liệu bàn giao cũ (đã lỗi thời, giữ để tham khảo): [archive/](archive/)

| Ngày | Thay đổi |
|---|---|
| 2026-12-01 | Đăng ký chuyển sang Google Form; gỡ hệ thống lead trên web |
| 2026-11-30 | Bảng giá, form và trang khóa học lấy dữ liệu từ Sanity; siết bảo mật API quản trị |
| 2026-11-22 | Bộ tài liệu bàn giao đầu tiên (nay ở `archive/`) |
