/**
 * Tính dữ liệu khối so sánh giá (học lẻ vs combo) từ dữ liệu CMS.
 * Một nguồn giá duy nhất: giá lẻ lấy từ khoá học, giá bán combo lấy từ gói,
 * giá gốc và mức tiết kiệm được tính ra.
 */

import type { Course, PackagePricing } from "@/lib/cms/types";

export interface ComboPricing {
  combo: PackagePricing;
  /** Khoá dùng để mở form đăng ký combo (có thể chưa được gán trong CMS) */
  comboCourseId?: string;
  singleCourses: Course[];
  originalPrice: number;
  salePrice: number;
  savingsAmount: number;
  savingsPercent: number;
}

/**
 * Trả về null khi CMS chưa đủ dữ liệu, để giao diện ẩn khối thay vì hiển thị số tự đặt.
 */
export function buildComboPricing(packages: PackagePricing[], courses: Course[]): ComboPricing | null {
  const combo = packages
    .filter((p) => p.isActive && p.packageType === "combo" && p.salePrice > 0)
    .sort((a, b) => a.sortOrder - b.sortOrder)[0];
  if (!combo) return null;

  const findCourse = (id: string) => courses.find((c) => c.id === id || c.slug === id);
  const includedIds = combo.includedCourseIds ?? [];
  const singleCourses = includedIds
    .map(findCourse)
    .filter((c): c is Course => Boolean(c && c.tuitionVnd > 0));

  // Thiếu bất kỳ khoá nào thì tổng giá gốc sẽ sai
  if (singleCourses.length === 0 || singleCourses.length !== includedIds.length) return null;

  const originalPrice = singleCourses.reduce((sum, c) => sum + c.tuitionVnd, 0);
  const savingsAmount = Math.max(0, originalPrice - combo.salePrice);

  return {
    combo,
    comboCourseId: combo.courseId,
    singleCourses,
    originalPrice,
    salePrice: combo.salePrice,
    savingsAmount,
    savingsPercent: Math.round((savingsAmount / originalPrice) * 100),
  };
}
