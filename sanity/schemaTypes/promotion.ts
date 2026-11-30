import { defineField, defineType } from "sanity";

export const promotionType = defineType({
  name: "promotions",
  title: "Promotions (Khuyến mãi)",
  type: "document",
  fields: [
    defineField({
      name: "code",
      title: "Mã ưu đãi",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Tên chương trình",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "discount_type",
      title: "Loại giảm giá",
      type: "string",
      options: {
        list: ["PERCENT", "FIXED_VND"],
      },
      initialValue: "PERCENT",
    }),
    defineField({
      name: "discount_value",
      title: "Giá trị giảm",
      type: "number",
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: "start_date",
      title: "Ngày bắt đầu",
      type: "string",
    }),
    defineField({
      name: "end_date",
      title: "Ngày kết thúc",
      type: "string",
    }),
    defineField({
      name: "applicable_courses",
      title: "Khóa học áp dụng",
      type: "string",
      initialValue: "ALL",
    }),
    defineField({
      name: "badge",
      title: "Badge hiển thị",
      type: "string",
    }),
    defineField({
      name: "is_active",
      title: "Đang kích hoạt",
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
      subtitle: "code",
    },
  },
});
