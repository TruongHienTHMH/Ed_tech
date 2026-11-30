"use client";

import React from "react";
import { Course } from "@/lib/cms/types";

interface CourseFigmaOverviewProps {
  course: Course;
}

export default function CourseFigmaOverview({ course }: CourseFigmaOverviewProps) {
  const descriptionText =
    course.description ||
    course.tagline ||
    "Xây dựng tư duy phân tích dữ liệu bài bản, từ xác định vấn đề và metrics đến trực quan hóa dữ liệu và thiết kế Dashboard hỗ trợ ra quyết định.";

  // Dữ liệu do CMS quản lý: mục nào trống thì ẩn, không tự thay bằng nội dung khác
  const whoIsForList = course.whoIsFor ?? [];
  const outcomesList = course.outcomes ?? [];
  const inputRequirementText = course.inputRequirement?.trim();

  return (
    <section
      id="overview"
      className="mb-12 flex flex-col gap-5 text-base sm:text-[18px] leading-[26px] break-words"
    >

      <div className="flex items-center">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Chi tiết khóa học
        </h2>
      </div>

      {/* 1. Mô tả khóa học (Figma Node 12:1927) */}
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold text-[#252525]">Mô tả khóa học:</h2>
        <p className="font-normal text-[#6c6c6c]">{descriptionText}</p>
      </div>

      {/* 2. Khóa học dành cho bạn nếu (Figma Node 12:1930) */}
      {whoIsForList.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold text-[#252525]">Khóa học dành cho bạn nếu:</h3>
          <ul className="list-disc pl-7 space-y-1 text-[#737373] font-normal">
            {whoIsForList.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 3. Sau khóa học bạn có thể (Figma Node 12:1933 - Thay thế CourseOutcomes) */}
      {outcomesList.length > 0 && (
        <div id="outcomes" className="flex flex-col gap-2">
          <h3 className="font-semibold text-[#252525]">Sau khóa học bạn có thể:</h3>
          <ul className="list-disc pl-7 space-y-1 text-[#737373] font-normal">
            {outcomesList.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. Yêu cầu đầu vào (Figma Node 12:1936) */}
      {inputRequirementText && (
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold text-[#252525]">Yêu cầu đầu vào:</h3>
          <ul className="list-disc pl-7 space-y-1 text-[#737373] font-normal">
            <li>{inputRequirementText}</li>
          </ul>
        </div>
      )}
    </section>
  );
}
