"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X } from "@/components/common/Icons";
import { seedSettings } from "@/data/seed-data";
import { SystemSettings } from "@/lib/cms/types";

interface FloatingCtaProps {
  settings?: SystemSettings;
}

export default function FloatingCta({ settings = seedSettings }: FloatingCtaProps) {
  const [isZaloModalOpen, setIsZaloModalOpen] = useState(false);

  const currentSettings = settings || seedSettings;
  const instagramUrl = currentSettings.instagramUrl || "https://www.instagram.com/datawithly/";
  const facebookUrl = currentSettings.facebookUrl || "https://www.facebook.com/datawithly.official1";
  const zaloUrl = currentSettings.zaloUrl || "https://zalo.me/0769361960";

  useEffect(() => {
    if (!isZaloModalOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsZaloModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isZaloModalOpen]);

  return (
    <>
      <aside
        aria-label="Kênh liên hệ hỗ trợ trực tuyến"
        className="fixed bottom-6 right-5 sm:right-6 z-40 flex flex-col items-end gap-3"
      >
        <div className="flex flex-col items-center gap-2.5">
          {/* Instagram Support */}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Theo dõi qua Instagram"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 backdrop-blur-md shadow-lg hover:shadow-xl border border-[#AF445A]/20 flex items-center justify-center p-2.5 transition-all hover:scale-110 active:scale-95 group"
          >
            <Image
              src="/assets/icons/instagram.svg"
              alt="Instagram"
              width={26}
              height={26}
              className="w-6 h-6 object-contain"
            />
          </a>

          {/* Messenger */}
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nhắn tin qua Facebook"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 backdrop-blur-md shadow-lg hover:shadow-xl border border-[#AF445A]/20 flex items-center justify-center p-2 transition-all hover:scale-110 active:scale-95 group"
          >
            <Image
              src="/assets/figma/5b4b011e79a58bd7bf7adc73dcbec0c01705d59d.png"
              alt="Facebook Messenger"
              width={30}
              height={30}
              className="object-contain"
            />
          </a>

          {/* Zalo QR Modal Trigger */}
          <button
            type="button"
            onClick={() => setIsZaloModalOpen(true)}
            aria-label="Tư vấn qua Zalo"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 backdrop-blur-md shadow-lg hover:shadow-xl border border-[#AF445A]/20 flex items-center justify-center p-2 transition-all hover:scale-110 active:scale-95 cursor-pointer group"
          >
            <Image
              src="/assets/figma/08742fdf977fc095f72d070c8238ee5aa891910d.png"
              alt="Zalo"
              width={30}
              height={30}
              className="object-contain"
            />
          </button>
        </div>
      </aside>

      {/* Zalo QR Modal */}
      {isZaloModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mã QR liên hệ Zalo"
          onClick={() => setIsZaloModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[360px] sm:max-w-[390px] bg-white rounded-3xl overflow-hidden shadow-2xl border border-white/20 p-4 flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setIsZaloModalOpen(false)}
              aria-label="Đóng mã QR Zalo"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative w-full rounded-2xl overflow-hidden">
              <Image
                src="/assets/mentor/qr-zalo.jpg"
                alt="QR Zalo Hứa Thảo Lý"
                width={760}
                height={1140}
                className="w-full h-auto block"
                priority
              />
            </div>

            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#0068FF] hover:bg-[#0057D9] text-white text-sm font-semibold text-center transition-colors"
            >
              Mở Zalo trực tiếp
            </a>
          </div>
        </div>
      )}
    </>
  );
}
