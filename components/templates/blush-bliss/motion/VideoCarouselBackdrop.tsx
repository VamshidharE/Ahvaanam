"use client";

import { useEffect, useRef, useState } from "react";
import type { BlushBlissCarouselClip } from "../types";

interface VideoCarouselBackdropProps {
  clips: BlushBlissCarouselClip[];
}

export function VideoCarouselBackdrop({ clips }: VideoCarouselBackdropProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [inView, setInView] = useState(false);
  const [hasApproached, setHasApproached] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        setInView(visible);
        if (visible) setHasApproached(true);
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pause active video decoders when scrolled away from Closing section
  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (!video) return;
      if (inView && !reducedMotion) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [inView, reducedMotion]);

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
            // Limit simultaneous video decoding to 3 visible clips and load only near viewport
            const shouldRenderVideo =
              Boolean(clip.videoSrc) &&
              hasApproached &&
              !reducedMotion &&
              copyIdx === 0 &&
              clipIdx < 3 &&
              !failedIds[clip.id];

            return (
              <div
                key={`${copyIdx}-${clip.id}`}
                className="relative mr-3 sm:mr-4 h-full w-[62vw] sm:w-[38vw] md:w-[28vw] max-w-[390px] shrink-0 overflow-hidden rounded-xl bg-[#2D1D24]/10"
              >
                <img
                  src={clip.posterSrc}
                  alt=""
                  width={480}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="absolute inset-0 h-full w-full object-cover contrast-[1.03]"
                />

                {shouldRenderVideo && (
                  <video
                    ref={(el) => {
                      videoRefs.current[clipIdx] = el;
                    }}
                    src={clip.videoSrc}
                    poster={clip.posterSrc}
                    autoPlay={inView}
                    muted
                    loop
                    playsInline
                    preload="none"
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [clip.id]: true }))
                    }
                    className="relative z-[1] h-full w-full object-cover contrast-[1.03]"
                  />
                )}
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
