/**
 * Danh sách khoá học hiển thị trong form đăng ký (lấy từ CMS)
 */

import { COURSE_SLUG_ALIASES } from "@/lib/constants/course-aliases";

export interface LeadCourseOption {
  id: string;
  slug: string;
  title: string;
}

export const GENERAL_COURSE = { id: "general", title: "Tư vấn chung" };

/** Tìm khoá theo id, slug hoặc alias. Không khớp thì không chọn sẵn khoá nào. */
export function resolveCourseId(courses: LeadCourseOption[], requested?: string): string | undefined {
  if (!requested) return undefined;
  const key = requested.trim().toLowerCase();
  const keys = [key, COURSE_SLUG_ALIASES[key]];
  return courses.find((c) => keys.includes(c.id.toLowerCase()) || keys.includes(c.slug.toLowerCase()))?.id;
}

/**
 * Giá trị gửi lên Sheets. `courses` đã sắp theo thứ tự hiển thị,
 * khoá được chọn đứng đầu là khoá chính.
 */
export function summarizeCourseSelection(courses: LeadCourseOption[], selectedIds: string[]) {
  const selected = courses.filter((c) => selectedIds.includes(c.id));
  return {
    courseId: selected[0]?.id ?? GENERAL_COURSE.id,
    courseNames: selected.map((c) => c.title).join(", ") || GENERAL_COURSE.title,
  };
}
