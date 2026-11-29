import { defineField, defineType } from "sanity";

export const studentProjectType = defineType({
  name: "student_projects",
  title: "Student Projects (Dự án Học viên)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Tên dự án",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "category",
      title: "Lĩnh vực",
      type: "string",
      options: {
        list: ["E-commerce", "Entertainment", "Finance", "Healthcare", "EdTech", "Logistics"],
      },
      initialValue: "E-commerce",
    }),
    defineField({
      name: "author_name",
      title: "Tác giả (Học viên)",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tools",
      title: "Công cụ sử dụng",
      type: "string",
      description: "vd: SQL, Cohort Analysis, Power BI",
    }),
    defineField({
      name: "metrics",
      title: "Kết quả / Tác động (Metrics)",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "image",
      title: "Ảnh Dashboard Dự án (Kéo thả)",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sort_order",
      title: "Thứ tự sắp xếp",
      type: "number",
      initialValue: 1,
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
      title: "title",
      subtitle: "author_name",
      media: "image",
    },
  },
});
