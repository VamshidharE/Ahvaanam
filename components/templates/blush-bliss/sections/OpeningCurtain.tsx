"use client";

import { useEffect, useState } from "react";
import { useBlushBliss } from "../context";

interface OpeningCurtainProps {
  onComplete?: () => void;
}

/**
 * Dreamy Floral Opening Reveal:
 * Restores the approved tap-skippable counter + slide-up curtain reveal
 * using pure GPU-composited transform (zero Framer Motion bundle overhead).
 */
export function OpeningCurtain({ onComplete }: OpeningCurtainProps) {
  const { isEditorPreview, data, clientId } = useBlushBliss();
  const isAkhilaSaiganesh = clientId === "akhila-saiganesh";
  const shouldSkip = isEditorPreview || !data.hero.showOpeningCurtain;
  const [phase, setPhase] = useState<"counting" | "exiting" | "done">(
    shouldSkip ? "done" : "counting"
  );
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (shouldSkip) {
      setPhase("done");
      onComplete?.();
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      onComplete?.();
      return;
    }

    let rafId = 0;
    const countDuration = isAkhilaSaiganesh ? 1050 : 680;
    const holdDuration = isAkhilaSaiganesh ? 1200 : 820;
    const exitDuration = 680;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / countDuration) * 100));
      setCount(pct);
      if (elapsed < countDuration) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    const exitTimer = window.setTimeout(() => {
      setCount(100);
      setPhase("exiting");
      onComplete?.();
    }, holdDuration);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, holdDuration + exitDuration);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [shouldSkip, onComplete, isAkhilaSaiganesh]);

  if (shouldSkip || phase === "done") return null;

  const { firstSide, secondSide } = data.families;
  const { invitation } = data;
  const isExiting = phase === "exiting";

  return (
    <div
      onClick={() => {
        if (!isExiting) {
          setPhase("exiting");
          onComplete?.();
          window.setTimeout(() => setPhase("done"), 680);
        }
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#2D1D24] px-6 py-10 text-[#FBF5F2] cursor-pointer select-none transition-transform duration-[680ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
      style={{
        transform: isExiting ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
      }}
      aria-label="Opening reveal"
    >
      <div className="w-full flex items-center justify-between font-mono-tech text-[10px] tracking-[0.24em] text-[#E6B8C0]/80 uppercase">
        <span>
          {firstSide.firstName} &amp; {secondSide.firstName}
        </span>
        <span>{invitation.dateShort}</span>
      </div>

      <div className="relative flex flex-col items-center">
        {isAkhilaSaiganesh && (
          <video
            src="/templates/blush-bliss/video/akhila-saiganesh-open.webm"
            autoPlay
            muted
            playsInline
            loop
            preload="auto"
            aria-hidden="true"
            className="mb-3 h-[210px] sm:h-[260px] w-auto object-contain pointer-events-none select-none drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
          />
        )}

        <div className="w-24 h-24 rounded-full border border-[#E6B8C0]/25 flex items-center justify-center relative">
          <div
            className="absolute inset-0 rounded-full border-t border-[#E6B8C0] animate-spin"
            style={{ animationDuration: "1.1s" }}
          />
          <span className="font-mono-tech text-xs tracking-widest text-[#E6B8C0]">
            {String(count).padStart(2, "0")}
          </span>
        </div>
        <p className="mt-4 font-serif-editorial italic text-xl tracking-wide text-[#E2CEB8]">
          {invitation.heading}
        </p>
      </div>

      <div className="w-full max-w-xs">
        <div className="h-[1px] w-full bg-[#FBF5F2]/15 overflow-hidden">
          <div
            className="h-full bg-[#E6B8C0] transition-[width] duration-75 ease-out"
            style={{ width: `${count}%` }}
          />
        </div>
        <p className="mt-2 text-center font-mono-tech text-[9px] tracking-[0.25em] text-[#E6B8C0]/60 uppercase">
          TAP TO ENTER
        </p>
      </div>
    </div>
  );
}
