import { defineField, defineType } from "sanity";
import { CurriculumSessionsInput } from "../components/CurriculumSessionsInput";

export const curriculumModuleType = defineType({
  name: "curriculum",
  title: "Curriculum (Lộ trình khóa học)",
  type: "document",
  fields: [
    defineField({
      name: "course",
      title: "Chọn Khóa học",
      type: "reference",
      to: [{ type: "courses" }],
      description: "Hệ thống sẽ tự động lấy Tổng số buổi và Số buổi/tuần từ Khóa học này.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "start_date",
      title: "Ngày khai giảng dự kiến (Nullable - Tùy chọn)",
      type: "string",
      description: "Có thể để trống nếu chưa ấn định ngày khai giảng chính thức.",
    }),
    defineField({
      name: "sessions",
      title: "Danh sách các Buổi học",
      type: "array",
      components: {
        input: CurriculumSessionsInput,
      },
      of: [
        {
          type: "object",
          name: "sessionItem",
          title: "Buổi học",
          fields: [
            defineField({
              name: "week",
              title: "Tuần",
              type: "number",
              validation: (rule) => rule.required().min(1).integer(),
            }),
            defineField({
              name: "day",
              title: "Buổi số",
              type: "number",
              validation: (rule) => rule.required().min(1).integer(),
            }),
            defineField({
              name: "sessionTitle",
              title: "Tiêu đề buổi học",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "sessionDesc",
              title: "Tiêu đề con / Mô tả ngắn",
              type: "text",
              rows: 2,
            }),
            defineField({
              name: "subContent",
              title: "Nội dung chi tiết (List points)",
              type: "array",
              of: [{ type: "string" }],
            }),
          ],
          preview: {
            select: {
              week: "week",
              day: "day",
              title: "sessionTitle",
            },
            prepare({ week, day, title }) {
              return {
                title: title || `Buổi ${day || "?"}`,
                subtitle: `Tuần ${week || "?"} — Buổi ${day || "?"}`,
              };
            },
          },
        },
      ],
    }),
  ],
  preview: {
    select: {
      courseTitle: "course.title",
      sessions: "sessions",
    },
    prepare({ courseTitle, sessions }) {
      const count = Array.isArray(sessions) ? sessions.length : 0;
      return {
        title: courseTitle ? `Lộ trình: ${courseTitle}` : "Lộ trình chưa gán khóa học",
        subtitle: `${count} buổi học`,
      };
    },
  },
});
