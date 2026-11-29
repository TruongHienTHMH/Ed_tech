import { defineField, defineType } from "sanity";

export const faqType = defineType({
  name: "faqs",
  title: "FAQs (Câu hỏi thường gặp)",
  type: "document",
  fields: [
    defineField({
      name: "category",
      title: "Danh mục",
      type: "string",
      options: {
        list: ["CHUNG", "LỊCH HỌC", "HỌC PHÍ", "ĐẦU RA"],
      },
      initialValue: "CHUNG",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "question",
      title: "Câu hỏi",
      type: "string",
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: "answer",
      title: "Câu trả lời",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "is_active",
      title: "Hiển thị",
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
      title: "question",
      subtitle: "category",
    },
  },
});
