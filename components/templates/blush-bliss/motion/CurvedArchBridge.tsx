"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface CurvedArchBridgeProps {
  topBg?: string;
  bottomBg?: string;
  strokeColor?: string;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
}

/**
 * Organic botanical petal-curve section boundary with straddling circular medallions.
 */
export function CurvedArchBridge({
  topBg = "#FBF5F2",
  bottomBg = "#2D1D24",
  strokeColor = "#B86B77",
  onPrev,
  onNext,
  prevLabel = "Previous chapter",
  nextLabel = "Next chapter",
}: CurvedArchBridgeProps) {
  return (
    <div
      className="relative w-full overflow-visible select-none"
      style={{ backgroundColor: topBg }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block w-full h-14 sm:h-20 md:h-28"
        aria-hidden="true"
      >
        <path
          d="M0,120 L0,42 C360,118 540,18 720,76 C900,134 1080,22 1440,42 L1440,120 Z"
          fill={bottomBg}
        />
        <path
          d="M0,42 C360,118 540,18 720,76 C900,134 1080,22 1440,42"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeOpacity="0.7"
        />
      </svg>

      {(onPrev || onNext) && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-8 md:px-12">
          <button
            type="button"
            onClick={onPrev}
            aria-label={prevLabel}
            className="pointer-events-auto flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#B86B77] text-[#FBF5F2] shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label={nextLabel}
            className="pointer-events-auto flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#FBF5F2] text-[#2D1D24] border border-[#B86B77]/30 shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
