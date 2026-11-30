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
      name: "package_type",
      title: "Loại gói",
      type: "string",
      options: { list: [{ title: "Combo", value: "combo" }] },
      initialValue: "combo",
      description: "Giá khoá lẻ được lấy trực tiếp từ mục Khóa học, không cần tạo gói lẻ.",
    }),
    defineField({
      name: "course",
      title: "Khóa học combo (dùng khi bấm đăng ký)",
      type: "reference",
      to: [{ type: "courses" }],
      validation: (rule) =>
        rule.custom((value, context) =>
          context.document?.package_type === "combo" && !value ? "Hãy chọn khóa học combo" : true
        ),
    }),
    defineField({
      name: "included_courses",
      title: "Các khóa lẻ trong combo",
      type: "array",
      of: [{ type: "reference", to: [{ type: "courses" }] }],
      description: "Giá gốc combo = tổng học phí ưu đãi của các khóa này. Mức tiết kiệm được tự tính.",
      validation: (rule) =>
        rule.unique().custom((value, context) =>
          context.document?.package_type === "combo" && !value?.length ? "Hãy chọn ít nhất 1 khóa lẻ" : true
        ),
    }),
    defineField({
      name: "original_price",
      title: "Giá gốc (VNĐ)",
      type: "number",
      hidden: true,
    }),
    defineField({
      name: "sale_price",
      title: "Giá bán combo (VNĐ)",
      type: "number",
      validation: (rule) => rule.required().positive(),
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
