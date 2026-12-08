"use client";

import React, { useEffect, useState } from "react";

interface FlowerAssetEntry {
  src: string;
  srcSm: string;
}

const INDIVIDUAL_FLOWER_ASSETS: readonly FlowerAssetEntry[] = [
  {
    src: "/templates/blush-bliss/floral/burgundy-bloom.webp",
    srcSm: "/templates/blush-bliss/floral/burgundy-bloom-sm.webp",
  },
  {
    src: "/templates/blush-bliss/floral/hero-peony.webp",
    srcSm: "/templates/blush-bliss/floral/hero-peony-sm.webp",
  },
  {
    src: "/templates/blush-bliss/floral/hero-peony-sm.webp",
    srcSm: "/templates/blush-bliss/floral/hero-peony-sm.webp",
  },
  {
    src: "/templates/blush-bliss/floral/ivory-blush-bloom.webp",
    srcSm: "/templates/blush-bliss/floral/ivory-blush-bloom-sm.webp",
  },
  {
    src: "/templates/blush-bliss/floral/marigold-bloom.webp",
    srcSm: "/templates/blush-bliss/floral/marigold-bloom-sm.webp",
  },
  {
    src: "/templates/blush-bliss/floral/sage-bloom.webp",
    srcSm: "/templates/blush-bliss/floral/sage-bloom-sm.webp",
  },
] as const;

type BloomMotionType =
  | "orbit-a"
  | "orbit-b"
  | "transit-lr"
  | "transit-rl"
  | "diag-ltr"
  | "diag-rtl";

interface BloomConfig {
  id: number;
  src: string;
  srcSm: string;
  sizePx: number;
  topPct: number;
  leftPct: number;
  opacity: number;
  baseScale: number;
  baseRotate: number;
  durationSec: number;
  delaySec: number;
  motionType: BloomMotionType;
}

const MOTION_CLASSES: Record<BloomMotionType, string> = {
  "orbit-a": "bb-bloom-drift-a",
  "orbit-b": "bb-bloom-drift-b",
  "transit-lr": "bb-bloom-transit-lr",
  "transit-rl": "bb-bloom-transit-rl",
  "diag-ltr": "bb-bloom-diag-ltr",
  "diag-rtl": "bb-bloom-diag-rtl",
};

function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function buildFloatingBlooms(isMobile: boolean): BloomConfig[] {
  const slots: Array<{
    topRange: [number, number];
    leftRange: [number, number];
    motion: BloomMotionType;
    depthBand: "near" | "mid" | "far";
  }> = isMobile
    ? [
        { topRange: [6, 16], leftRange: [6, 24], motion: "diag-ltr", depthBand: "mid" },
        { topRange: [8, 18], leftRange: [70, 90], motion: "diag-rtl", depthBand: "far" },
        { topRange: [24, 36], leftRange: [6, 22], motion: "transit-lr", depthBand: "near" },
        { topRange: [25, 39], leftRange: [56, 78], motion: "diag-rtl", depthBand: "mid" },
        { topRange: [56, 70], leftRange: [6, 22], motion: "orbit-a", depthBand: "far" },
        { topRange: [66, 82], leftRange: [70, 90], motion: "transit-rl", depthBand: "near" },
      ]
    : [
        { topRange: [7, 17], leftRange: [4, 18], motion: "diag-ltr", depthBand: "mid" },
        { topRange: [6, 16], leftRange: [26, 42], motion: "transit-lr", depthBand: "far" },
        { topRange: [7, 17], leftRange: [58, 76], motion: "diag-rtl", depthBand: "far" },
        { topRange: [12, 24], leftRange: [60, 78], motion: "diag-rtl", depthBand: "near" },
        { topRange: [24, 38], leftRange: [5, 20], motion: "transit-lr", depthBand: "near" },
        { topRange: [22, 34], leftRange: [78, 92], motion: "transit-rl", depthBand: "mid" },
        { topRange: [42, 56], leftRange: [12, 26], motion: "orbit-a", depthBand: "mid" },
        { topRange: [42, 58], leftRange: [74, 89], motion: "diag-rtl", depthBand: "near" },
        { topRange: [60, 76], leftRange: [8, 24], motion: "diag-ltr", depthBand: "far" },
        { topRange: [62, 78], leftRange: [66, 80], motion: "transit-rl", depthBand: "mid" },
        { topRange: [68, 84], leftRange: [82, 94], motion: "orbit-a", depthBand: "far" },
      ];

  return slots.map((slot, i) => {
    const asset = INDIVIDUAL_FLOWER_ASSETS[i % INDIVIDUAL_FLOWER_ASSETS.length];
    const sizeRange: [number, number] =
      slot.depthBand === "near"
        ? isMobile
          ? [78, 102]
          : [110, 148]
        : slot.depthBand === "mid"
          ? isMobile
            ? [56, 78]
            : [76, 108]
          : isMobile
            ? [42, 60]
            : [52, 76];

    const opacityRange: [number, number] =
      slot.depthBand === "near"
        ? [0.64, 0.84]
        : slot.depthBand === "mid"
          ? [0.48, 0.68]
          : [0.34, 0.52];

    const durationRange: [number, number] =
      slot.motion.startsWith("transit") || slot.motion.startsWith("diag")
        ? [26, 40]
        : [24, 38];

    const durationSec = Math.round(randBetween(durationRange[0], durationRange[1]));
    const sizePx = Math.round(randBetween(sizeRange[0], sizeRange[1]));

    return {
      id: i,
      src: asset.src,
      srcSm: asset.srcSm,
      sizePx,
      topPct: Number(randBetween(slot.topRange[0], slot.topRange[1]).toFixed(1)),
      leftPct: Number(randBetween(slot.leftRange[0], slot.leftRange[1]).toFixed(1)),
      opacity: Number(randBetween(opacityRange[0], opacityRange[1]).toFixed(2)),
      baseScale: Number(randBetween(0.92, 1.08).toFixed(2)),
      baseRotate: Math.round(randBetween(-14, 14)),
      durationSec,
      delaySec: Number((-randBetween(0, durationSec * 0.85)).toFixed(1)),
      motionType: slot.motion,
    };
  });
}

export function FloatingHeroFlowers() {
  const [blooms, setBlooms] = useState<BloomConfig[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)");
    setReducedMotion(Boolean(mq && mq.matches));

    const isMobile =
      typeof window !== "undefined" ? window.innerWidth < 640 : false;
    setBlooms(buildFloatingBlooms(isMobile));
  }, []);

  if (blooms.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[4] overflow-hidden select-none"
    >
      {blooms.map((bloom) => {
        const motionClass = reducedMotion ? "" : MOTION_CLASSES[bloom.motionType];
        const cssVars = {
          "--bb-ast-scale": String(bloom.baseScale),
          "--bb-ast-rot": `${bloom.baseRotate}deg`,
          animationDuration: reducedMotion ? undefined : `${bloom.durationSec}s`,
          animationDelay: reducedMotion ? undefined : `${bloom.delaySec}s`,
        } as React.CSSProperties;

        return (
          <div
            key={bloom.id}
            style={{
              position: "absolute",
              top: `${bloom.topPct}%`,
              left: `${bloom.leftPct}%`,
              width: `${bloom.sizePx}px`,
              height: `${bloom.sizePx}px`,
              opacity: bloom.opacity,
              transform: "translate(-50%, -50%)",
            }}
          >
            <img
              src={bloom.srcSm}
              srcSet={`${bloom.srcSm} 180w, ${bloom.src} 280w`}
              sizes={`${bloom.sizePx}px`}
              width={bloom.sizePx}
              height={bloom.sizePx}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="low"
              draggable={false}
              className={`${motionClass} w-full h-auto object-contain select-none`}
              style={cssVars}
            />
          </div>
        );
      })}
    </div>
  );
}
