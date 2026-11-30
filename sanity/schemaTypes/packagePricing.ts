import { defineField, defineType } from "sanity";

export const packagePricingType = defineType({
  name: "packages_pricing",
  title: "Packages & Pricing (Gói Combo & Học phí)",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Tên gói học",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug (Mã gói)",
      type: "slug",
      options: { source: "name", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "original_price",
      title: "Giá gốc (VNĐ)",
      type: "number",
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: "sale_price",
      title: "Giá ưu đãi (VNĐ)",
      type: "number",
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: "badge",
      title: "Badge hiển thị",
      type: "string",
      description: "vd: TIẾT KIỆM ~16%",
    }),
    defineField({
      name: "features_list",
      title: "Danh sách quyền lợi",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "is_popular",
      title: "Gói nổi bật (Popular)",
      type: "boolean",
      initialValue: false,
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
      title: "name",
      subtitle: "badge",
    },
  },
});
