/**
 * Đăng ký khóa học qua Google Form. Website không nhận và không lưu thông tin học viên.
 */

import { trackClickRegister } from "@/lib/analytics/gtm";

export const REGISTRATION_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdcTWVjB3MIB9KFnZneHqHqNEgp9ylkJiS-JW4E3riMJ2MkEQ/viewform?usp=send_form";

export function openRegistrationForm({ ctaLocation, courseId }: { ctaLocation: string; courseId?: string }) {
  trackClickRegister({ cta_location: ctaLocation, course_id: courseId });

  const tab = window.open(REGISTRATION_FORM_URL, "_blank");
  if (tab) {
    tab.opener = null;
  } else {
    // Trình duyệt trong ứng dụng hoặc trình chặn popup: mở ngay tại tab hiện tại
    window.location.assign(REGISTRATION_FORM_URL);
  }
}
