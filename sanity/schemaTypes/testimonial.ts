import { defineField, defineType } from "sanity";

export const testimonialType = defineType({
  name: "testimonials",
  title: "Testimonials (Đánh giá học viên)",
  type: "document",
  fields: [
    defineField({
      name: "student_name",
      title: "Tên học viên",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Khóa học / Vị trí",
      type: "string",
    }),
    defineField({
      name: "company",
      title: "Công ty",
      type: "string",
    }),
    defineField({
      name: "avatar",
      title: "Ảnh đại diện (Tùy chọn)",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "course",
      title: "Khóa học đã tham gia (Tùy chọn)",
      type: "reference",
      to: [{ type: "courses" }],
    }),
    defineField({
      name: "rating",
      title: "Số sao đánh giá (1–5)",
      type: "number",
      initialValue: 5,
      validation: (rule) => rule.required().min(1).max(5).integer(),
    }),
    defineField({
      name: "review_text",
      title: "Nội dung đánh giá",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "is_featured",
      title: "Nổi bật",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "is_active",
      title: "Hiển thị",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "student_name",
      subtitle: "role",
      media: "avatar",
    },
  },
});
