import { defineField, defineType } from "sanity";

export const courseType = defineType({
  name: "courses",
  title: "Courses (Khóa học)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Tên khóa học",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "course_kind",
      title: "Phân loại khóa học",
      type: "string",
      options: {
        list: [
          { title: "Khóa học nền tảng", value: "Khóa học nền tảng" },
          { title: "Khóa học chuyên sâu", value: "Khóa học chuyên sâu" },
          { title: "Khóa học nổi bật", value: "Khóa học nổi bật" },
        ],
      },
      initialValue: "Khóa học nền tảng",
    }),
    defineField({
      name: "tag",
      title: "Tag (Nhãn ngắn)",
      type: "string",
      description: "vd: SQL, Dashboard, End-to-End",
    }),
    defineField({
      name: "tagline",
      title: "Tagline (Mô tả ngắn 1 câu)",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "description",
      title: "Mô tả chi tiết khóa học",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "tuition_vnd",
      title: "Học phí ưu đãi (VNĐ)",
      type: "number",
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: "original_tuition_vnd",
      title: "Học phí gốc (VNĐ)",
      type: "number",
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: "level",
      title: "Cấp độ",
      type: "string",
      options: {
        list: ["Beginner", "Intermediate", "Advanced"],
      },
      initialValue: "Beginner",
    }),
    defineField({
      name: "study_style",
      title: "Hình thức học",
      type: "string",
      initialValue: "Live Class",
    }),
    defineField({
      name: "student_enrollment",
      title: "Số lượng học viên",
      type: "number",
      initialValue: 200,
    }),
    defineField({
      name: "total_sessions",
      title: "Tổng số buổi học",
      type: "number",
      description: "Dùng để tự động sinh số buổi học bên mục Lộ trình (Curriculum).",
      validation: (rule) => rule.required().min(1).integer(),
    }),
    defineField({
      name: "sessions_per_week",
      title: "Số buổi học / 1 tuần",
      type: "number",
      initialValue: 2,
      description: "Dùng để tự động chia tuần cho Lộ trình học (mặc định 2 buổi/tuần).",
      validation: (rule) => rule.required().min(1).max(7).integer(),
    }),
    defineField({
      name: "practice_count",
      title: "Số bài thực hành lớn",
      type: "number",
      initialValue: 0,
    }),
    defineField({
      name: "capstone_count",
      title: "Số dự án Capstone",
      type: "number",
      initialValue: 1,
    }),
    defineField({
      name: "who_is_for",
      title: "Khóa học dành cho ai",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "outcomes",
      title: "Sau khóa học làm được gì",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "input_requirement",
      title: "Yêu cầu đầu vào",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "cover_image",
      title: "Ảnh bìa khóa học",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "is_featured",
      title: "Khóa học nổi bật",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "is_active",
      title: "Đang mở bán / Hiển thị",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "sort_order",
      title: "Thứ tự sắp xếp",
      type: "number",
      initialValue: 1,
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "course_kind",
      media: "cover_image",
    },
  },
});
