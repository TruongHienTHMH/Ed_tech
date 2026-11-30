import { defineField, defineType } from "sanity";

export const blogPostType = defineType({
  name: "blog_posts",
  title: "Blog Posts (Bài viết)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Tiêu đề bài viết",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Danh mục",
      type: "reference",
      to: [{ type: "blog_categories" }],
      description: "Chọn danh mục có sẵn hoặc bấm (+ Create) để tự nhập & lưu danh mục mới.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "thumbnail",
      title: "Ảnh Thumbnail (Hiển thị ở thẻ danh sách Blog)",
      type: "image",
      options: {
        hotspot: true,
      },
      description:
        "Chuẩn tỷ lệ 16:9 (1200x675px hoặc 1280x720px), định dạng WebP/JPG/PNG < 500KB. Đặt chữ/logo trong vùng 80% giữa để không bị che bởi badge danh mục.",
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text (SEO)",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "cover_image",
      title: "Ảnh bìa lớn (Cover Image ở đầu trang chi tiết - Tùy chọn)",
      type: "image",
      options: {
        hotspot: true,
      },
      description:
        "Nếu bỏ trống sẽ tự dùng Ảnh Thumbnail ở trên. Khuyên dùng ảnh ngang 16:9 hoặc 4:3, rộng tối thiểu 1200px, WebP/JPG/PNG < 500KB.",
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text (SEO)",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "description",
      title: "Mô tả ngắn",
      type: "text",
      rows: 3,
      description: "",
    }),
    defineField({
      name: "excerpt",
      title: "Tóm tắt ngắn (Excerpt & Meta Description SEO)",
      type: "text",
      rows: 3,
      description: "Hiển thị ở card danh sách Blog và phần mô tả SEO.",
    }),
    defineField({
      name: "content_markdown",
      title: "Nội dung bài viết (Markdown)",
      type: "text",
      rows: 18,
      description:
        "Soạn thảo hoặc copy-paste trực tiếp định dạng Markdown (# Heading, **bold**, ```sql ... ```). Ảnh chèn trong bài dùng ![Mô tả](url) — khuyên dùng ảnh ngang rộng >= 800px (WebP/JPG/PNG < 500KB).",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Tác giả",
      type: "reference",
      to: [{ type: "mentor_profiles" }],
      description: "Chọn tác giả từ danh sách Mentor.",
    }),
    defineField({
      name: "published_at",
      title: "Ngày xuất bản",
      type: "date",
      initialValue: () => new Date().toISOString().split("T")[0],
    }),
    defineField({
      name: "is_active",
      title: "Hiển thị công khai",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "category.title",
      media: "thumbnail",
    },
  },
});
