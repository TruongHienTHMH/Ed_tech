import { defineField, defineType } from "sanity";

export const blogCategoryType = defineType({
  name: "blog_categories",
  title: "Blog Categories (Danh mục Blog)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Tên danh mục",
      type: "string",
      description: "vd: SQL, Dashboard, Data Analytics, Python, Career...",
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      options: {
        source: "title",
        maxLength: 64,
      },
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "title",
    },
  },
});
