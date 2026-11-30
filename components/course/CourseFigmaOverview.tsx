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

  const whoIsForList =
    course.whoIsFor && course.whoIsFor.length > 0
      ? course.whoIsFor
      : [
          "Bạn là người mới bắt đầu và muốn xây dựng nền tảng Data Analytics theo một lộ trình có hệ thống",
          "Bạn là sinh viên hoặc người đang định hướng/chuyển hướng sang Data Analyst",
          "Bạn đã biết một phần SQL hoặc Data Analytics nhưng kiến thức còn rời rạc",
          "Bạn muốn học cả kỹ năng xử lý dữ liệu và tư duy phân tích thay vì chỉ học công cụ",
        ];

  const outcomesList =
    course.outcomes && course.outcomes.length > 0
      ? course.outcomes
      : [
          "Sử dụng SQL để truy vấn, tổng hợp, kết hợp và làm sạch dữ liệu",
          "Tiếp cận Business Problem theo một quy trình có hệ thống",
          "Xác định Metrics phù hợp với từng bài toán",
          "Phân tích dữ liệu và đưa ra Insight, đồng thời đưa ra đề xuất hành động",
          "Trực quan hóa dữ liệu và xây dựng dashboard",
        ];

  const inputRequirementText =
    course.inputRequirement ||
    (course.slug === "data-analytical-thinking"
      ? "Học viên cần có kiến thức SQL cơ bản, bao gồm truy vấn, lọc, tổng hợp và kết hợp dữ liệu."
      : "Khóa học không yêu cầu kiến thức đầu vào");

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
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold text-[#252525]">Khóa học dành cho bạn nếu:</h3>
        <ul className="list-disc pl-7 space-y-1 text-[#737373] font-normal">
          {whoIsForList.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>

      {/* 3. Sau khóa học bạn có thể (Figma Node 12:1933 - Thay thế CourseOutcomes) */}
      <div id="outcomes" className="flex flex-col gap-2">
        <h3 className="font-semibold text-[#252525]">Sau khóa học bạn có thể:</h3>
        <ul className="list-disc pl-7 space-y-1 text-[#737373] font-normal">
          {outcomesList.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>

      {/* 4. Yêu cầu đầu vào (Figma Node 12:1936) */}
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold text-[#252525]">Yêu cầu đầu vào:</h3>
        <ul className="list-disc pl-7 space-y-1 text-[#737373] font-normal">
          <li>{inputRequirementText}</li>
        </ul>
      </div>
    </section>
  );
}
