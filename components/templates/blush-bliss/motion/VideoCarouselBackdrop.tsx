"use client";

import { useEffect, useRef, useState } from "react";
import type { BlushBlissCarouselClip } from "../types";

interface VideoCarouselBackdropProps {
  clips: BlushBlissCarouselClip[];
}

export function VideoCarouselBackdrop({ clips }: VideoCarouselBackdropProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [inView, setInView] = useState(false);
  const [hasApproached, setHasApproached] = useState(false);
  const [visibleSlots, setVisibleSlots] = useState<Record<string, boolean>>({});
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Track vertical viewport approach & visibility for the closing section
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        setInView(visible);
        if (visible) setHasApproached(true);
      },
      { rootMargin: "350px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Track which marquee tiles are inside or near the horizontal viewing window
  useEffect(() => {
    const root = hostRef.current;
    if (!root) return;

    const tileObserver = new IntersectionObserver(
      (entries) => {
        setVisibleSlots((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const entry of entries) {
            const key = (entry.target as HTMLElement).dataset.slotKey;
            if (!key) continue;
            if (Boolean(next[key]) !== entry.isIntersecting) {
              next[key] = entry.isIntersecting;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      },
      { root, rootMargin: "220px" }
    );

    Object.values(slotRefs.current).forEach((node) => {
      if (node) tileObserver.observe(node);
    });

    return () => tileObserver.disconnect();
  }, [clips, reducedMotion]);

  // Play videos that are visible in viewport & marquee window; pause off-screen decoders
  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([slotKey, video]) => {
      if (!video) return;
      const shouldPlay = inView && !reducedMotion && Boolean(visibleSlots[slotKey]);
      if (shouldPlay) {
        if (video.paused) {
          video.play().catch(() => {});
        }
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, [inView, visibleSlots, reducedMotion, clips]);

  if (!clips.length) return null;

  const trackCopies = reducedMotion ? [0] : [0, 1];

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="closing-marquee-track h-full items-stretch opacity-[0.76]">
        {trackCopies.map((copyIdx) =>
          clips.map((clip, clipIdx) => {
            const slotKey = `${copyIdx}-${clip.id || clipIdx}`;
            const hasVideo = Boolean(clip.videoSrc) && !failedIds[clip.id];
            const isSlotVisible = Boolean(visibleSlots[slotKey]);

            return (
              <div
                key={slotKey}
                data-slot-key={slotKey}
                ref={(el) => {
                  slotRefs.current[slotKey] = el;
                }}
                className="relative mr-3 sm:mr-4 h-full w-[62vw] sm:w-[38vw] md:w-[28vw] max-w-[390px] shrink-0 overflow-hidden rounded-xl bg-[#2D1D24]/15"
              >
                {hasVideo && hasApproached ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[slotKey] = el;
                    }}
                    src={clip.videoSrc}
                    autoPlay={inView && !reducedMotion && isSlotVisible}
                    muted
                    loop
                    playsInline
                    preload={isSlotVisible ? "auto" : "metadata"}
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [clip.id]: true }))
                    }
                    className="relative z-[1] h-full w-full object-cover contrast-[1.03]"
                  />
                ) : clip.posterSrc && failedIds[clip.id] ? (
                  <img
                    src={clip.posterSrc}
                    alt=""
                    width={480}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover contrast-[1.03]"
                  />
                ) : null}
              </div>
            );
          })
        )}
      </div>

      <div className="absolute inset-0 z-[2] bg-gradient-to-b from-[#FBF5F2]/82 via-[#FBF5F2]/44 to-[#FBF5F2]/76 md:bg-gradient-to-r md:from-[#FBF5F2]/86 md:via-[#FBF5F2]/36 md:to-[#FBF5F2]/10" />
      <div className="absolute inset-x-0 top-0 h-14 z-[3] bg-gradient-to-b from-[#FBF5F2] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-14 z-[3] bg-gradient-to-t from-[#FBF5F2] to-transparent" />
    </div>
  );
}
