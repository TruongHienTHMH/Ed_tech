"use client";

import React from "react";
import Image from "next/image";

const HIGHLIGHTS: string[] = [
  "Bạn là người mới bắt đầu và muốn xây dựng nền tảng Data Analytics theo một lộ trình có hệ thống",
  "Bạn là sinh viên hoặc người đang định hướng/chuyển hướng sang Data Analyst",
  "Thực hành dữ liệu thật & Case Study doanh nghiệp cùng Mentor review 1-1 sát tuyển dụng",
];

export default function CourseFigmaHighlights() {
  return (
    <section className="mb-12 flex flex-col gap-6" id="highlights">
      <h2 className="font-heading font-medium text-[28px] sm:text-[32px] leading-[40px] tracking-[-1.28px] text-[#252525]">
        Điểm nổi bật
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {HIGHLIGHTS.map((text, index) => (
          <div
            key={index}
            className="bg-white border border-[#e9e9ec] rounded-[12px] p-4 flex flex-col gap-3 h-full hover:border-[#AF445A]/30 hover:shadow-sm transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-[9px] bg-[#EEE8FD] p-[9px] flex items-center justify-center shrink-0">
              <Image
                src="/assets/decorations/highlight-icon.png"
                alt="Highlight icon"
                width={30}
                height={30}
                className="w-[30px] h-[30px] object-contain"
              />
            </div>
            <p className="text-[16px] leading-[22px] font-normal text-[#646473] break-words">
              {text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
