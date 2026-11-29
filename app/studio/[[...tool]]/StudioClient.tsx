"use client";

import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export default function StudioClient() {
  if (!isSanityConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F8] px-4 py-12">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-neutral-200 shadow-lg p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#AF445A]/10 text-[#AF445A] font-bold text-xl">
            CMS
          </div>
          <h1 className="font-heading font-bold text-2xl text-[#252525]">
            Sanity Studio chưa được kết nối Project ID
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Để kích hoạt giao diện quản trị nội dung <strong>LYDATA CMS Studio</strong>, hãy tạo một project miễn phí trên{" "}
            <a
              href="https://www.sanity.io/manage"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#AF445A] font-semibold underline"
            >
              sanity.io/manage
            </a>{" "}
            và thêm các biến sau vào file <code className="px-1.5 py-0.5 bg-neutral-100 rounded text-xs">.env.local</code>:
          </p>
          <pre className="text-left text-xs bg-[#1F242F] text-white/90 p-4 rounded-xl overflow-x-auto leading-relaxed">
{`NEXT_PUBLIC_SANITY_PROJECT_ID="your_project_id"
NEXT_PUBLIC_SANITY_DATASET="production"`}
          </pre>
          <p className="text-xs text-neutral-500">
            Sau khi lưu <code className="px-1 py-0.5 bg-neutral-100 rounded">.env.local</code>, khởi động lại server (<code className="px-1 py-0.5 bg-neutral-100 rounded">npm run dev</code>) và tải lại trang này.
          </p>
        </div>
      </div>
    );
  }

  return <NextStudio config={config} />;
}
