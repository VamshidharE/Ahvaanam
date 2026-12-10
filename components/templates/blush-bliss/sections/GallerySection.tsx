"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SplitRevealText } from "../motion/SplitRevealText";
import { BotanicalOutline } from "../motion/BotanicalOutline";
import { useBlushBliss } from "../context";
import { EditableSlot } from "../EditableSlot";
import { emitAnalyticsInteraction } from "@/lib/analytics/useInvitationTracker";

/**
 * Section 5: Natural-Aspect-Ratio Editorial Masonry Gallery on Warm Ivory Blush.
 * Renders every photograph in its own natural proportions (`width: 100%; height: auto;`)
 * without forced aspect frames, manual focal-position cropping, or captions.
 */
export function GallerySection() {
  const { data, isEditorPreview } = useBlushBliss();
  const { gallerySection } = data;
  const photos = gallerySection.photos ?? [];

  const sectionRef = useRef<HTMLElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(isEditorPreview);
  const touchStartX = useRef<number | null>(null);

  const goPrev = useCallback(() => {
    setLightboxIdx((prev) => {
      if (prev === null || !photos.length) return null;
      const next = (prev - 1 + photos.length) % photos.length;
      if (!isEditorPreview) {
        emitAnalyticsInteraction("gallery_image_view", "gallery", { index: next });
      }
      return next;
    });
  }, [isEditorPreview, photos.length]);

  const goNext = useCallback(() => {
    setLightboxIdx((prev) => {
      if (prev === null || !photos.length) return null;
      const next = (prev + 1) % photos.length;
      if (!isEditorPreview) {
        emitAnalyticsInteraction("gallery_image_view", "gallery", { index: next });
      }
      return next;
    });
  }, [isEditorPreview, photos.length]);

  useEffect(() => {
    if (isEditorPreview || revealed) return;
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isEditorPreview, revealed]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [lightboxIdx, goPrev, goNext]);

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] ?? null : null;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      data-section-id="gallery"
      className="relative overflow-hidden bg-[#FBF5F2] text-[#24171D] py-10 sm:py-14"
    >
      <BotanicalOutline
        variant="stem"
        strokeColor="#B86B77"
        className="pointer-events-none hidden md:block absolute -right-8 top-10 w-36 opacity-25 scale-x-[-1]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#B86B77]/18">
          <div>
            <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#8F4A56] uppercase">
              <EditableSlot
                bindingPath="gallery.eyebrow"
                sectionId="gallery"
                label="Gallery Eyebrow"
                fieldKind="short-text"
                currentValue={gallerySection.eyebrow}
              >
                <span>{gallerySection.eyebrow}</span>
              </EditableSlot>
              {" · "}
              {photos.length} MOMENTS
            </span>
            <EditableSlot
              bindingPath="gallery.heading"
              sectionId="gallery"
              label="Gallery Heading"
              fieldKind="short-text"
              currentValue={gallerySection.heading}
              as="div"
            >
              <SplitRevealText
                text={gallerySection.heading}
                triggerOnScroll
                mode="words"
                className="mt-1 font-display text-5xl sm:text-6xl leading-[0.88] text-[#24171D]"
              />
            </EditableSlot>
          </div>
          <p className="max-w-md font-serif-editorial italic text-base sm:text-lg text-[#24171D]/80 sm:text-right">
            <EditableSlot
              bindingPath="gallery.subtitle"
              sectionId="gallery"
              label="Gallery Subtitle"
              fieldKind="long-text"
              currentValue={gallerySection.subtitle}
            >
              <span>{gallerySection.subtitle}</span>
            </EditableSlot>
          </p>
        </div>

        {/* Dynamic Natural-Proportion Masonry (2 cols mobile, 3 cols md, 4 cols xl) */}
        <div className="mt-6 sm:mt-8 columns-2 md:columns-3 xl:columns-4 gap-3 sm:gap-4">
          {photos.map((photo, index) => {
            const hasIntrinsic =
              typeof photo.width === "number" &&
              photo.width > 0 &&
              typeof photo.height === "number" &&
              photo.height > 0;

            const card = (
              <button
                type="button"
                onClick={() => {
                  if (!isEditorPreview) {
                    setLightboxIdx(index);
                    emitAnalyticsInteraction("gallery_open", "gallery", { index });
                    emitAnalyticsInteraction("gallery_image_view", "gallery", { index });
                  }
                }}
                aria-label={
                  isEditorPreview
                    ? `Edit photograph ${index + 1}`
                    : `View photograph ${index + 1}`
                }
                className="group relative block w-full overflow-hidden rounded-2xl bg-[#F3E4E1]/60 text-left shadow-[0_14px_28px_-18px_rgba(45,29,36,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B86B77] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF5F2] cursor-pointer"
              >
                <div className="gallery-masonry-parallax w-full">
                  <img
                    src={photo.src}
                    srcSet={photo.srcSet}
                    sizes="(max-width: 767px) 46vw, (max-width: 1279px) 30vw, 23vw"
                    alt={photo.alt || `Wedding photograph ${index + 1}`}
                    width={hasIntrinsic ? photo.width : undefined}
                    height={hasIntrinsic ? photo.height : undefined}
                    style={
                      hasIntrinsic
                        ? { aspectRatio: `${photo.width} / ${photo.height}` }
                        : undefined
                    }
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    className="block w-full h-auto transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                {/* Subtle hover affordance on desktop */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#2D1D24]/65 text-[#FBF5F2] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </button>
            );

            return (
              <div
                key={photo.id}
                className={`gallery-masonry-item break-inside-avoid mb-3 sm:mb-4 transition-[transform,opacity] duration-700 ease-out ${
                  revealed
                    ? "opacity-100 translate-y-0"
                    : index % 2 === 0
                      ? "opacity-0 translate-y-4"
                      : "opacity-0 translate-y-7"
                }`}
                style={
                  revealed
                    ? { transitionDelay: `${Math.min(index * 45, 360)}ms` }
                    : undefined
                }
              >
                {isEditorPreview ? (
                  <EditableSlot
                    bindingPath={`gallery.photos.${index}.src`}
                    sectionId="gallery"
                    label={`Gallery Photo ${index + 1}`}
                    fieldKind="image"
                    currentValue={photo.src}
                    as="div"
                  >
                    {card}
                  </EditableSlot>
                ) : (
                  card
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Lightbox rendered via Portal so viewport backdrop & scroll lock work cleanly */}
      {!isEditorPreview &&
        activePhoto &&
        lightboxIdx !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            data-lenis-prevent
            onClick={() => setLightboxIdx(null)}
            onWheel={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchMove={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) > 44) {
                if (delta > 0) goPrev();
                else goNext();
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1D24]/92 p-3 sm:p-8 backdrop-blur-md touch-none overscroll-none"
            role="dialog"
            aria-modal="true"
            aria-label={`Photograph ${lightboxIdx + 1} of ${photos.length}`}
          >
            <div
              key={activePhoto.id}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#3B2630] shadow-2xl border border-[#E6B8C0]/25"
            >
              <div className="relative flex items-center justify-center bg-[#24171D]">
                <img
                  src={activePhoto.fullSrc || activePhoto.src}
                  alt={activePhoto.alt || `Wedding photograph ${lightboxIdx + 1}`}
                  className="max-h-[82vh] w-auto max-w-full object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous photograph"
                      className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#2D1D24]/80 text-[#FBF5F2] border border-[#E6B8C0]/25 backdrop-blur-sm hover:bg-[#B86B77] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next photograph"
                      className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#2D1D24]/80 text-[#FBF5F2] border border-[#E6B8C0]/25 backdrop-blur-sm hover:bg-[#B86B77] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-[#FBF5F2]">
                <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#E6B8C0]/80 uppercase">
                  {lightboxIdx + 1} / {photos.length}
                </span>

                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close lightbox"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B86B77] text-[#FBF5F2] hover:bg-[#8F4A56] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
