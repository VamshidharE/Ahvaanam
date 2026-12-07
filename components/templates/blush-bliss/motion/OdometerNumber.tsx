"use client";

import { useEffect, useRef, useState } from "react";

interface OdometerNumberProps {
  value: number | string;
  padLength?: number;
  className?: string;
  triggerOnScroll?: boolean;
}

export function OdometerNumber({
  value,
  padLength = 2,
  className = "",
  triggerOnScroll = true,
}: OdometerNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(
    typeof value === "number" ? String(value).padStart(padLength, "0") : value
  );

  useEffect(() => {
    if (typeof value !== "number") {
      setDisplay(value);
      return;
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(String(value).padStart(padLength, "0"));
      return;
    }

    let rafId = 0;
    const runCount = () => {
      const start = performance.now();
      const duration = 900;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(value * eased);
        setDisplay(String(current).padStart(padLength, "0"));
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    if (!triggerOnScroll || !ref.current) {
      runCount();
      return () => cancelAnimationFrame(rafId);
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runCount();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(ref.current);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [value, padLength, triggerOnScroll]);

  return (
    <span ref={ref} suppressHydrationWarning className={`tabular-nums inline-block ${className}`}>
      {display}
    </span>
  );
}
