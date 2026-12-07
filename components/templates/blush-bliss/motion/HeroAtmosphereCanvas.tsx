"use client";

import { useEffect, useRef } from "react";

interface HeroAtmosphereCanvasProps {
  variant?: "dark" | "light";
  className?: string;
}

/**
 * Lightweight native 2D Canvas floral atmosphere:
 * Renders gently drifting blush-pink & champagne petals plus subtle stardust
 * with zero Three.js bundle overhead, DPR clamping, visibility/off-screen pause,
 * and strict prefers-reduced-motion compliance.
 */
export function HeroAtmosphereCanvas({
  variant = "dark",
  className = "",
}: HeroAtmosphereCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    let width = container.clientWidth || 390;
    let height = container.clientHeight || 844;
    const isMobile = width < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);

    const resizeCanvas = () => {
      if (!container) return;
      width = container.clientWidth || 390;
      height = container.clientHeight || 844;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const palette =
      variant === "dark"
        ? ["#E6B8C0", "#B86B77", "#E2CEB8", "#FBF5F2"]
        : ["#E6B8C0", "#B86B77", "#D8A1AB", "#5E7460"];
    const petalAlpha = variant === "dark" ? 0.48 : 0.4;
    const dustColor = variant === "dark" ? "#E6B8C0" : "#B86B77";

    const petalCount = isMobile ? 12 : 22;
    const petals = Array.from({ length: petalCount }, (_, i) => ({
      baseX: Math.random() * width,
      y: Math.random() * height,
      size: (isMobile ? 5.5 : 7) + Math.random() * 6.5,
      speedY: 16 + Math.random() * 20,
      swayAmp: 12 + Math.random() * 22,
      swayFreq: 0.45 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.65,
      color: palette[i % palette.length],
    }));

    const dustCount = isMobile ? 18 : 36;
    const dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.4,
      speedX: (Math.random() - 0.5) * 6,
      speedY: -4 - Math.random() * 6,
    }));

    let rafId = 0;
    let visible = true;
    let tabVisible = typeof document === "undefined" ? true : !document.hidden;
    let lastTs = performance.now();
    const minFrameGapMs = isMobile ? 28 : 16;

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      lastTs = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const drawFrame = (now: number) => {
      rafId = requestAnimationFrame(drawFrame);
      if (!visible || !tabVisible) {
        lastTs = now;
        return;
      }
      const elapsedMs = now - lastTs;
      if (elapsedMs < minFrameGapMs) return;
      const dt = Math.min(elapsedMs / 1000, 0.05);
      const t = now / 1000;
      lastTs = now;

      ctx.clearRect(0, 0, width, height);

      // Subtle champagne stardust
      ctx.globalAlpha = variant === "dark" ? 0.34 : 0.25;
      ctx.fillStyle = dustColor;
      for (const d of dust) {
        d.x += d.speedX * dt;
        d.y += d.speedY * dt;
        if (d.y < -4) d.y = height + 4;
        if (d.x < -4) d.x = width + 4;
        if (d.x > width + 4) d.x = -4;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gently swaying & rotating blush petals
      ctx.globalAlpha = petalAlpha;
      for (const p of petals) {
        p.y += p.speedY * dt;
        p.rot += p.spin * dt;
        if (p.y > height + 20) {
          p.y = -20;
          p.baseX = Math.random() * width;
        }
        const x = p.baseX + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;

        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        const s = p.size;
        ctx.moveTo(0, -s * 0.6);
        ctx.bezierCurveTo(s * 0.55, -s * 0.2, s * 0.6, s * 0.45, 0, s * 0.7);
        ctx.bezierCurveTo(-s * 0.6, s * 0.45, -s * 0.55, -s * 0.2, 0, -s * 0.6);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(drawFrame);
    window.addEventListener("resize", resizeCanvas, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resizeCanvas);
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [variant]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    />
  );
}
