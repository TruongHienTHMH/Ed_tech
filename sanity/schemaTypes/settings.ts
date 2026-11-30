import { defineField, defineType } from "sanity";

export const settingsType = defineType({
  name: "settings",
  title: "System Settings (Cài đặt chung)",
  type: "document",
  fields: [
    defineField({
      name: "hotline",
      title: "Hotline tư vấn",
      type: "string",
      initialValue: "(+84) 769 361 960",
    }),
    defineField({
      name: "zalo_url",
      title: "Zalo URL",
      type: "url",
      initialValue: "https://zalo.me/0769361960",
    }),
    defineField({
      name: "contact_email",
      title: "Email liên hệ",
      type: "string",
      initialValue: "lyhuathithao@gmail.com",
    }),
    defineField({
      name: "facebook_url",
      title: "Facebook URL",
      type: "url",
      initialValue: "https://www.facebook.com/datawithly.official1",
    }),
    defineField({
      name: "instagram_url",
      title: "Instagram URL",
      type: "url",
      initialValue: "https://www.instagram.com/datawithly/",
    }),
    defineField({
      name: "threads_url",
      title: "Threads URL",
      type: "url",
      initialValue: "https://www.threads.com/@datawithly",
    }),
    defineField({
      name: "tiktok_url",
      title: "TikTok URL",
      type: "url",
      initialValue: "https://www.tiktok.com/@datawithly",
    }),
    defineField({
      name: "announcement_bar",
      title: "Nội dung Announcement Bar",
      type: "string",
    }),
    defineField({
      name: "web_deploy_url",
      title: "Website Production URL",
      type: "url",
      initialValue: "https://datawithly.com",
    }),
    defineField({
      name: "active_revalidation_env",
      title: "Môi trường Revalidation",
      type: "string",
      options: {
        list: ["PROD", "LOCAL"],
      },
      initialValue: "PROD",
    }),
  ],
  preview: {
    prepare() {
      return {
        title: "Cấu hình Hệ thống & Mạng xã hội (Singleton)",
        subtitle: "Hotline, Zalo, Facebook, Instagram, Email",
      };
    },
  },
});
