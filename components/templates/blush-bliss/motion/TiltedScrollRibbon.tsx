"use client";

import { useEffect, useRef, useState } from "react";
import { useBlushBliss } from "../context";

interface TiltedScrollRibbonProps {
  items?: string[];
  tiltDeg?: number;
  bgColor?: string;
  textColor?: string;
  className?: string;
}

export function TiltedScrollRibbon({
  items,
  tiltDeg = -2.2,
  bgColor = "#E6B8C0",
  textColor = "#2D1D24",
  className = "",
}: TiltedScrollRibbonProps) {
  const { data } = useBlushBliss();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  const resolvedItems = items ?? [
    `${data.families.firstSide.firstName} & ${data.families.secondSide.firstName}`,
    data.invitation.heading.toUpperCase(),
    data.invitation.dateDisplay.toUpperCase(),
    data.invitation.cityState.toUpperCase(),
    `${data.families.firstSide.surname.toUpperCase()} & ${data.families.secondSide.surname.toUpperCase()} FAMILIES`,
  ];

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const repeated = [...resolvedItems, ...resolvedItems, ...resolvedItems, ...resolvedItems];

  return (
    <div
      ref={wrapperRef}
      className={`relative z-30 w-[108vw] -ml-[4vw] overflow-hidden py-2.5 sm:py-3 shadow-[0_10px_30px_rgba(0,0,0,0.35)] select-none ${className}`}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        transform: `rotate(${tiltDeg}deg)`,
      }}
      aria-hidden="true"
    >
      <div
        data-paused={inView ? "false" : "true"}
        className="bb-ribbon-track items-center whitespace-nowrap"
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-4 px-4 font-display text-lg sm:text-xl md:text-2xl tracking-[0.06em]"
          >
            <span>{label}</span>
            <span className="text-xs sm:text-sm opacity-80">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
