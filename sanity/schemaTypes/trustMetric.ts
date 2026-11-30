import { defineField, defineType } from "sanity";

export const trustMetricType = defineType({
  name: "trust_metrics",
  title: "Trust Metrics (Chỉ số uy tín)",
  type: "document",
  fields: [
    defineField({
      name: "number_display",
      title: "Con số hiển thị",
      type: "string",
      description: "vd: 500+, 95%, 4.9/5",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "label",
      title: "Nhãn mô tả",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "icon_name",
      title: "Tên Icon",
      type: "string",
      initialValue: "Star",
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
      title: "number_display",
      subtitle: "label",
    },
  },
});
