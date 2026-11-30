import { defineField, defineType } from "sanity";

export const mentorType = defineType({
  name: "mentor_profiles",
  title: "Mentor Profiles (Giảng viên)",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Họ và tên",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Chức danh (Role / Title)",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "bio",
      title: "Tiểu sử & Kinh nghiệm",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "companies_worked",
      title: "Công ty từng làm việc",
      type: "string",
      description: "Phân cách bằng dấu phẩy (vd: MoMo, Tiki, ACB)",
    }),
    defineField({
      name: "avatar",
      title: "Ảnh chân dung",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "linkedin_url",
      title: "LinkedIn URL",
      type: "url",
      initialValue: "https://www.linkedin.com/in/thao-ly-hua/",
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
      title: "name",
      subtitle: "title",
      media: "avatar",
    },
  },
});
