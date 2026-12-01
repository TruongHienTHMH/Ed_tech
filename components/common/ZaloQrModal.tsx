"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { X } from "@/components/common/Icons";

interface ZaloQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  zaloUrl?: string;
}

export default function ZaloQrModal({ isOpen, onClose, zaloUrl }: ZaloQrModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mã QR liên hệ Zalo"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[360px] sm:max-w-[390px] max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-white/20 p-4 flex flex-col items-center gap-3"
      >
        <button
          type="button"
          onClick={onClose}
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
          href={zaloUrl || "https://zalo.me/0769361960"}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-[#0068FF] hover:bg-[#0057D9] text-white text-sm font-semibold text-center transition-colors"
        >
          Mở Zalo trực tiếp
        </a>
      </div>
    </div>
  );
}
