"use client";

import { useEffect, useState } from "react";
import LeadModal from "./LeadModal";
import type { LeadCourseOption } from "@/lib/modules/leads/course-options";

export interface OpenLeadModalOptions {
  courseId?: string;
  ctaLocation?: string;
  initialEmail?: string;
}

export function openLeadModal(options?: OpenLeadModalOptions) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("open-lead-modal", { detail: options || {} })
    );
  }
}

export default function LeadModalManager({ courses }: { courses: LeadCourseOption[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [courseId, setCourseId] = useState<string | undefined>(undefined);
  const [ctaLocation, setCtaLocation] = useState("page_cta");
  const [initialEmail, setInitialEmail] = useState("");

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent<OpenLeadModalOptions>;
      // Luôn ghi đè để CTA chung không giữ khoá của lần mở trước
      setCourseId(customEvent.detail?.courseId);
      setInitialEmail(customEvent.detail?.initialEmail ?? "");
      if (customEvent.detail?.ctaLocation) {
        setCtaLocation(customEvent.detail.ctaLocation);
      }
      setIsOpen(true);
    };

    window.addEventListener("open-lead-modal", handleOpen);
    return () => {
      window.removeEventListener("open-lead-modal", handleOpen);
    };
  }, []);

  return (
    <LeadModal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      courses={courses}
      defaultCourseId={courseId}
      ctaLocation={ctaLocation}
      initialEmail={initialEmail}
    />
  );
}
