"use client";

import { useEffect, useRef } from "react";

interface BotanicalOutlineProps {
  variant?: "stem" | "bloom" | "garland";
  strokeColor?: string;
  className?: string;
  scrub?: boolean;
}

/**
 * Fine-line botanical SVG path drawing animated lightly via IntersectionObserver + CSS
 * stroke-dashoffset transition (zero GSAP/ScrollTrigger main-thread overhead).
 */
export function BotanicalOutline({
  variant = "stem",
  strokeColor = "#B86B77",
  className = "",
}: BotanicalOutlineProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const paths = Array.from(
      svg.querySelectorAll<SVGGeometryElement>("path, circle")
    );
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      paths.forEach((p) => {
        p.style.strokeDasharray = "none";
        p.style.strokeDashoffset = "0";
      });
      return;
    }

    const draw = () => {
      paths.forEach((p, idx) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        p.style.transition = `stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 0.1}s`;
        requestAnimationFrame(() => {
          p.style.strokeDashoffset = "0";
        });
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          draw();
          io.disconnect();
        }
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(svg);

    return () => io.disconnect();
  }, [variant]);

  if (variant === "bloom") {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 220 220"
        fill="none"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M110 110 C110 62, 152 38, 165 65 C176 90, 142 110, 110 110 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <path
          d="M110 110 C158 110, 182 152, 155 165 C130 176, 110 142, 110 110 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <path
          d="M110 110 C110 158, 68 182, 55 155 C44 130, 78 110, 110 110 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <path
          d="M110 110 C62 110, 38 68, 65 55 C90 44, 110 78, 110 110 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <circle cx="110" cy="110" r="14" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.55" />
      </svg>
    );
  }

  if (variant === "garland") {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 420 120"
        fill="none"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M10 90 Q120 20 210 60 T410 35"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <path
          d="M85 45 C75 20, 102 12, 115 36 C108 50, 92 52, 85 45 Z"
          stroke={strokeColor}
          strokeWidth="1.1"
          strokeOpacity="0.42"
        />
        <path
          d="M205 60 C192 84, 218 98, 232 76 C224 62, 212 58, 205 60 Z"
          stroke={strokeColor}
          strokeWidth="1.1"
          strokeOpacity="0.42"
        />
        <path
          d="M322 44 C314 18, 344 14, 352 38 C342 50, 328 52, 322 44 Z"
          stroke={strokeColor}
          strokeWidth="1.1"
          strokeOpacity="0.42"
        />
      </svg>
    );
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 180 340"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M90 330 C82 250, 110 180, 88 90 C84 65, 92 38, 102 18"
        stroke={strokeColor}
        strokeWidth="1.3"
        strokeOpacity="0.45"
      />
      <path
        d="M90 220 C52 212, 34 182, 54 166 C74 156, 90 192, 90 220 Z"
        stroke={strokeColor}
        strokeWidth="1.15"
        strokeOpacity="0.4"
      />
      <path
        d="M93 155 C132 148, 148 118, 128 102 C108 92, 93 128, 93 155 Z"
        stroke={strokeColor}
        strokeWidth="1.15"
        strokeOpacity="0.4"
      />
      <path
        d="M102 18 C78 24, 68 48, 86 64 C104 72, 122 50, 114 26 C110 18, 105 17, 102 18 Z"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeOpacity="0.52"
      />
    </svg>
  );
}
