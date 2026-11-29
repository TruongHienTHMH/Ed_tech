import type { StructureResolver } from "sanity/structure";

/**
 * Custom Sanity Studio Structure:
 * Pins `settings` as a Singleton at the top and groups Blog, Courses, and Marketing cleanly.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("LYDATA CMS")
    .items([
      S.listItem()
        .title("⚙️ System Settings (Cài đặt chung)")
        .id("settings")
        .child(
          S.document()
            .schemaType("settings")
            .documentId("system-settings")
        ),
      S.divider(),
      S.documentTypeListItem("blog_posts").title("📝 Blog Posts (Bài viết)"),
      S.documentTypeListItem("blog_categories").title("🏷️ Blog Categories (Danh mục Blog)"),
      S.divider(),
      S.documentTypeListItem("courses").title("🎓 Courses (Khóa học)"),
      S.documentTypeListItem("curriculum").title("📚 Curriculum (Lộ trình khóa học)"),
      S.documentTypeListItem("packages_pricing").title("💎 Packages & Pricing (Gói Combo)"),
      S.documentTypeListItem("promotions").title("🎁 Promotions (Khuyến mãi)"),
      S.divider(),
      S.documentTypeListItem("student_projects").title("🚀 Student Projects (Dự án học viên)"),
      S.documentTypeListItem("testimonials").title("⭐ Testimonials (Đánh giá học viên)"),
      S.documentTypeListItem("mentor_profiles").title("👤 Mentor Profiles (Giảng viên)"),
      S.documentTypeListItem("faqs").title("❓ FAQs (Câu hỏi thường gặp)"),
      S.documentTypeListItem("trust_metrics").title("📊 Trust Metrics (Chỉ số uy tín)"),
    ]);
