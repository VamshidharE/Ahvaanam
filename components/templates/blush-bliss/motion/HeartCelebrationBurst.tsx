"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";

export interface HeartBurstInstance {
  id: number;
  x: number;
  y: number;
}

const BURST_PARTICLES = [
  { angle: -115, dist: 64, scale: 0.9, color: "#E07A8C", delay: 0.02, kind: "heart" },
  { angle: -72, dist: 78, scale: 1.05, color: "#E6B8C0", delay: 0.04, kind: "heart" },
  { angle: -32, dist: 62, scale: 0.8, color: "#FBF5F2", delay: 0.03, kind: "spark" },
  { angle: -148, dist: 58, scale: 0.75, color: "#FBF5F2", delay: 0.05, kind: "spark" },
  { angle: 18, dist: 54, scale: 0.85, color: "#D99B26", delay: 0.04, kind: "spark" },
  { angle: 162, dist: 52, scale: 0.8, color: "#E07A8C", delay: 0.05, kind: "heart" },
  { angle: -90, dist: 92, scale: 0.72, color: "#B86B77", delay: 0.07, kind: "heart" },
  { angle: -52, dist: 70, scale: 0.65, color: "#D99B26", delay: 0.06, kind: "spark" },
] as const;

export function HeartCelebrationBurst({
  burst,
  onDone,
}: {
  burst: HeartBurstInstance;
  onDone: (id: number) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDone(burst.id), 1250);
    return () => window.clearTimeout(timer);
  }, [burst.id, onDone]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-1/2 select-none"
      style={{ left: burst.x, top: burst.y }}
    >
      {/* Expanding luminous ring */}
      <motion.div
        initial={{ scale: 0.35, opacity: 0.9 }}
        animate={{ scale: 2.1, opacity: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-16 w-16 rounded-full border-2 border-[#E6B8C0]"
      />

      {/* Hero glowing central heart */}
      <motion.div
        initial={{ scale: 0.25, y: 8, opacity: 0, rotate: -10 }}
        animate={{
          scale: [0.25, 1.38, 1.05, 0.94],
          y: [8, -12, -30, -56],
          opacity: [0, 1, 1, 0],
          rotate: [-10, 6, -3, 0],
        }}
        transition={{ duration: 1.15, times: [0, 0.24, 0.68, 1], ease: "easeOut" }}
        className="relative flex items-center justify-center drop-shadow-[0_10px_28px_rgba(224,122,140,0.65)]"
      >
        <svg width="54" height="54" viewBox="0 0 24 24" fill="none">
          <path
            d="M2 8.69444C2 13.0348 7.58942 17.858 10.4107 19.9677C11.3601 20.6776 12.6399 20.6776 13.5893 19.9677C16.4106 17.858 22 13.0348 22 8.69444C22 5.82563 19.8947 3.5 17 3.5C15.5 3.5 14 4 12 6C10 4 8.5 3.5 7 3.5C4.10526 3.5 2 5.82563 2 8.69444Z"
            fill="#E07A8C"
            stroke="#FBF5F2"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      {/* Radiating mini hearts & blush sparkles */}
      {BURST_PARTICLES.map((p, idx) => {
        const rad = (p.angle * Math.PI) / 180;
        const tx = Math.cos(rad) * p.dist;
        const ty = Math.sin(rad) * p.dist - 12;

        return (
          <motion.div
            key={idx}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{
              x: tx,
              y: ty,
              scale: [0, p.scale, p.scale * 0.55],
              opacity: [0, 0.95, 0],
              rotate: idx % 2 === 0 ? 22 : -22,
            }}
            transition={{
              duration: 0.78,
              delay: p.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            {p.kind === "heart" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M2 8.69444C2 13.0348 7.58942 17.858 10.4107 19.9677C11.3601 20.6776 12.6399 20.6776 13.5893 19.9677C16.4106 17.858 22 13.0348 22 8.69444C22 5.82563 19.8947 3.5 17 3.5C15.5 3.5 14 4 12 6C10 4 8.5 3.5 7 3.5C4.10526 3.5 2 5.82563 2 8.69444Z"
                  fill={p.color}
                />
              </svg>
            ) : (
              <span
                className="block h-2 w-2 rounded-full"
                style={{
                  backgroundColor: p.color,
                  boxShadow: `0 0 8px ${p.color}`,
                }}
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
