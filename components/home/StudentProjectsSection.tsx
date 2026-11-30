"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X } from "@/components/common/Icons";
import { Badge } from "@/components/common/Badge";
import { StudentProject } from "@/lib/cms/types";
import { seedStudentProjects } from "@/data/seed-data";
import { SafeImage } from "@/components/common/SafeImage";
import { resolveImageUrl, getFigmaFallback } from "@/lib/constants/image-fallbacks";
import { STUDENT_PROJECT_IMAGES } from "@/lib/constants/section-images";

interface StudentProjectsSectionProps {
  projects?: StudentProject[];
}

interface DisplayProject {
  id: string;
  image: string;
  fallbackIdx: number;
}

/**
 * Repeats items enough times so the base set covers wide desktop viewports,
 * then duplicates the base set once for a pixel-exact seamless 0% -> -50% loop.
 */
function buildSeamlessTrack(
  items: DisplayProject[],
  minBaseCount = 6
): {
  trackItems: DisplayProject[];
  baseCount: number;
} {
  if (items.length === 0) return { trackItems: [], baseCount: 0 };
  const base: DisplayProject[] = [];
  while (base.length < minBaseCount) {
    base.push(...items);
  }
  return {
    trackItems: [...base, ...base],
    baseCount: base.length,
  };
}

export default function StudentProjectsSection({
  projects = seedStudentProjects,
}: StudentProjectsSectionProps) {
  const [selectedProject, setSelectedProject] = useState<DisplayProject | null>(null);
  const [isTouchPaused, setIsTouchPaused] = useState<boolean>(false);

  // Khóa cuộn trang khi mở popup modal và hỗ trợ phím Escape
  useEffect(() => {
    if (!selectedProject) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject]);

  // Nạp toàn bộ danh sách projects
  const activeProjects = projects && projects.length > 0 ? projects : seedStudentProjects;
  const displayProjects: DisplayProject[] = activeProjects.map((p, idx) => {
    const registryItem = STUDENT_PROJECT_IMAGES[idx];
    return {
      id: p.id || registryItem?.id || `p-${idx}`,
      image: resolveImageUrl(p.imageUrl || registryItem?.filePath, "project", idx),
      fallbackIdx: idx % 9,
    };
  });

  // Chia dữ liệu thành 3 hàng xen kẽ; nếu dữ liệu ít thì fallback dùng chung displayProjects
  const rawRow1 = displayProjects.filter((_, idx) => idx % 3 === 0);
  const rawRow2 = displayProjects.filter((_, idx) => idx % 3 === 1);
  const rawRow3 = displayProjects.filter((_, idx) => idx % 3 === 2);

  const rowsConfig = [
    {
      key: "row-1",
      direction: "left" as const,
      ...buildSeamlessTrack(rawRow1.length > 0 ? rawRow1 : displayProjects, 6),
    },
    {
      key: "row-2",
      direction: "right" as const,
      ...buildSeamlessTrack(rawRow2.length > 0 ? rawRow2 : displayProjects, 6),
    },
    {
      key: "row-3",
      direction: "left" as const,
      ...buildSeamlessTrack(rawRow3.length > 0 ? rawRow3 : displayProjects, 6),
    },
  ];

  const isGlobalPaused = isTouchPaused || selectedProject !== null;

  return (
    <section
      id="projects"
      className="relative w-full bg-white overflow-hidden scroll-mt-20 sm:scroll-mt-24"
    >
      {/* Absolute Background SVG (Figma Group 472 / 12:834) */}
      <div className="absolute -top-[0] left-1/2 -translate-x-1/2 min-w-[1920px] w-full h-[582px] pointer-events-none select-none z-0">
        <Image
          src="/assets/decorations/stu-project-background.svg"
          alt="Student Projects Background"
          width={1920}
          height={582}
          className="w-full h-full object-cover object-top"
          priority
        />
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 pt-22 sm:pt-26 pb-12 sm:pb-16 flex flex-col items-center">
        {/* Badge (Figma Node 12:875) */}
        <div className="mb-3.5">
          <Badge variant="outlinePrimary" size="md">
            PROJECT HỌC VIÊN
          </Badge>
        </div>

        {/* Section Title */}
        <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-[40px] leading-tight text-center text-white mb-8 sm:mb-10 max-w-[680px]">
          Dự án của học viên qua các khóa học tại LYDATA
        </h2>

        {/* 3-Row Alternating Infinite Marquee Tracks (Row 1: Left, Row 2: Right, Row 3: Left) */}
        <div
          className="relative w-full mask-marquee-edges space-y-2 sm:space-y-3 mb-6 sm:mb-8"
          onTouchStart={() => setIsTouchPaused(true)}
          onTouchEnd={() => setIsTouchPaused(false)}
          onTouchCancel={() => setIsTouchPaused(false)}
        >
          {rowsConfig.map((row) => {
            const durationSec = Math.max(36, row.baseCount * 8);

            return (
              <div key={row.key} className="w-full overflow-hidden py-2">
                <div
                  className={
                    row.direction === "left"
                      ? "animate-marquee-item"
                      : "animate-marquee-item-reverse"
                  }
                  style={{
                    ["--marquee-duration" as string]: `${durationSec}s`,
                    animationPlayState: isGlobalPaused ? "paused" : undefined,
                  }}
                >
                  {row.trackItems.map((project, idx) => {
                    const uniqueKey = `${row.key}-${project.id}-${idx}`;

                    return (
                      <div
                        key={uniqueKey}
                        className="relative group w-[280px] sm:w-[330px] lg:w-[370px] shrink-0 mr-4 sm:mr-5"
                      >
                        {/* Aura Glow Effect */}
                        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#AF445A] via-[#FFC934]/60 to-[#784080] opacity-0 group-hover:opacity-100 blur-md transition-all duration-300 pointer-events-none" />

                        {/* Main Project Card */}
                        <div
                          onClick={() => setSelectedProject(project)}
                          className="relative h-[190px] sm:h-[220px] rounded-2xl overflow-hidden border-4 border-white shadow-[0_4px_16px_rgba(0,0,0,0.12)] group-hover:shadow-[0_16px_36px_rgba(175,68,90,0.3)] bg-neutral-900 cursor-pointer transform group-hover:-translate-y-1.5 transition-all duration-300"
                        >
                          <SafeImage
                            src={project.image}
                            fallbackSrc={getFigmaFallback("project", project.fallbackIdx)}
                            alt="project"
                            fill
                            sizes="(max-width: 768px) 280px, (max-width: 1200px) 330px, 370px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {/* Hover Overlay: Aura Glow & Popup Zoom Trigger */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 sm:p-5">
                            <div className="flex-1 flex items-center justify-center">
                              <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-all duration-300 group-hover:bg-[#AF445A]">
                                <svg
                                  className="w-5 h-5 text-white"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2.2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                                  />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox / Popup Preview Modal */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6 cursor-zoom-out animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between pb-3 text-white cursor-default"
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              aria-label="Đóng xem trước"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[80vh] w-full h-[75vh] rounded-2xl overflow-hidden border-2 border-white/20 bg-neutral-950/80 shadow-2xl cursor-default"
          >
            <Image
              src={selectedProject.image}
              alt="project"
              fill
              sizes="(max-width: 1280px) 95vw, 1200px"
              className="object-contain"
              priority
            />
          </div>

          <p className="text-white/60 text-xs mt-3 flex items-center gap-1 select-none">
            <span>
              Nhấn phím <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white font-mono">Esc</kbd> hoặc bấm ra ngoài để đóng
            </span>
          </p>
        </div>
      )}

      {/* Lower Transition Wave Banner (Figma Node 12:837 & 12:890 / Rectangle 1575 & 1578) */}
      <div className="w-full overflow-hidden leading-none select-none pointer-events-none">
        <Image
          src="/assets/decorations/banner-lower.svg"
          alt="Transition Lower Wave Banner"
          width={1920}
          height={40}
          className="w-full h-auto object-cover"
        />
      </div>
    </section>
  );
}
