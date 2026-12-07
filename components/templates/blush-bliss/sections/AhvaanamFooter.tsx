"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { BotanicalOutline } from "../motion/BotanicalOutline";
import { useBlushBliss } from "../context";

/**
 * Section 8: Compact Branded Closing Signature Footer.
 * Restored verbatim from the original Blush & Bliss design:
 * warm ivory-blush gradient, corner BotanicalOutline stems, lowercase serif couple names,
 * "Designed with love by Ahvaanam.", compact golden 5-star rating connected to `/api/invitation/${clientId}/feedback`,
 * Ahvaanam brand logo and WWW.AHVAANAM.IN link.
 */
export function AhvaanamFooter() {
  const { data, clientId, isEditorPreview } = useBlushBliss();
  const { firstSide, secondSide } = data.families;

  const isLocalOrDemo =
    !clientId ||
    clientId.startsWith("demo-") ||
    clientId.startsWith("preview") ||
    isEditorPreview;

  const storageKey = `ahvaanam-invitation-rating-${clientId || "demo"}`;
  const deviceKey = "ahvaanam_device_token";

  const footerRef = useRef<HTMLElement>(null);
  const starRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [justSelected, setJustSelected] = useState(false);
  const [persistedToServer, setPersistedToServer] = useState(false);

  const displayNames = `${firstSide.firstName.toLowerCase()} & ${secondSide.firstName.toLowerCase()}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 5) {
        setSelectedRating(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const [footerVisible, setFooterVisible] = useState(isEditorPreview);

  useEffect(() => {
    if (footerVisible) return;
    const el = footerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFooterVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFooterVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [footerVisible]);

  const handleSelectRating = useCallback(
    async (value: number) => {
      setSelectedRating(value);
      setJustSelected(true);
      try {
        window.localStorage.setItem(storageKey, String(value));
      } catch {
        // Ignore private browsing or storage errors cleanly
      }

      if (isLocalOrDemo) {
        setPersistedToServer(false);
        return;
      }

      try {
        let deviceId = window.localStorage.getItem(deviceKey) || "";
        if (!deviceId) {
          deviceId = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          window.localStorage.setItem(deviceKey, deviceId);
        }

        const res = await fetch(`/api/invitation/${clientId}/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceId, rating: value }),
        });
        setPersistedToServer(res.ok);
      } catch {
        setPersistedToServer(false);
      }
    },
    [clientId, isLocalOrDemo, storageKey]
  );

  useEffect(() => {
    if (!justSelected) return;
    const timer = window.setTimeout(() => setJustSelected(false), 550);
    return () => window.clearTimeout(timer);
  }, [justSelected]);

  const activeLevel = hoverRating ?? selectedRating ?? 0;

  return (
    <footer
      ref={footerRef}
      data-section-id="footer"
      aria-label="Wedding invitation footer and Ahvaanam attribution"
      className="relative overflow-hidden border-t border-[#B86B77]/22 bg-gradient-to-b from-[#FBF5F2] to-[#F3E4E1] text-[#24171D] py-6 sm:py-7 px-4 sm:px-8"
    >
      {/* Compact corner botanical stems matching Dreamy Floral aesthetic */}
      <BotanicalOutline
        variant="stem"
        strokeColor="#B86B77"
        className="pointer-events-none absolute -left-8 bottom-0 w-20 sm:w-24 opacity-25"
      />
      <BotanicalOutline
        variant="stem"
        strokeColor="#5E7460"
        className="pointer-events-none absolute -right-8 bottom-0 w-20 sm:w-24 opacity-20 scale-x-[-1]"
      />

      <div
        className={`ahvaanam-footer-inner relative z-10 mx-auto max-w-md flex flex-col items-center text-center transition-all duration-700 ease-out ${
          footerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3.5"
        }`}
      >
        {/* Delicate floral hairline ornament */}
        <div
          className="mb-2 flex items-center gap-2.5 text-[#B86B77]/60"
          aria-hidden="true"
        >
          <span className="h-px w-8 bg-[#B86B77]/30" />
          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
            <path d="M12 3c1.6 2.8 4.2 3.8 7 3.8-.8 2.8-.2 5.4 2 7.2-2.8 1-4.8 3.2-5 6-2-2.2-4.6-2.8-7.4-2.2 1.2-2.6.8-5.4-1.2-7.4 2.8-.6 4.4-2.8 4.6-5.4Zm0 5.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z" />
          </svg>
          <span className="h-px w-8 bg-[#B86B77]/30" />
        </div>

        {/* Dynamic Couple Names & Attribution */}
        <p className="font-serif-editorial text-2xl sm:text-[28px] leading-tight text-[#24171D] capitalize">
          {displayNames}
        </p>
        <p className="mt-0.5 font-serif-editorial italic text-sm sm:text-base text-[#8F4A56]">
          Designed with love by Ahvaanam.
        </p>

        {/* Compact Golden 5-Star Rating */}
        <div className="mt-3 flex flex-col items-center">
          <p className="font-mono-tech text-[9px] tracking-[0.22em] text-[#8F4A56] uppercase">
            A LITTLE LOVE FOR AHVAANAM ✨
          </p>

          <div
            role="radiogroup"
            aria-label="Rate your experience with this Ahvaanam invitation"
            onMouseLeave={() => setHoverRating(null)}
            className="mt-1 inline-flex items-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((starValue) => {
              const isSelected =
                selectedRating !== null && starValue <= selectedRating;
              const isHoveredOnly =
                hoverRating !== null &&
                starValue <= hoverRating &&
                !isSelected;

              return (
                <button
                  key={starValue}
                  ref={(node) => {
                    starRefs.current[starValue - 1] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selectedRating === starValue}
                  aria-label={`Rate ${starValue} out of 5 stars`}
                  onClick={() => handleSelectRating(starValue)}
                  onMouseEnter={() => setHoverRating(starValue)}
                  onFocus={() => setHoverRating(starValue)}
                  onBlur={() => setHoverRating(null)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const next = Math.min(5, starValue + 1);
                      handleSelectRating(next);
                      starRefs.current[next - 1]?.focus();
                    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                      e.preventDefault();
                      const prev = Math.max(1, starValue - 1);
                      handleSelectRating(prev);
                      starRefs.current[prev - 1]?.focus();
                    }
                  }}
                  className={`p-1.5 bg-transparent rounded transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A23A] focus-visible:ring-offset-1 focus-visible:ring-offset-[#F6EAE7] ${
                    starValue <= activeLevel ? "scale-105" : ""
                  } ${justSelected && isSelected ? "scale-120" : ""}`}
                >
                  <Star
                    className={`h-[18px] w-[18px] transition-all duration-200 ${
                      isSelected
                        ? "fill-[#D6A23A] text-[#B88424] drop-shadow-[0_0_6px_rgba(214,162,58,0.42)]"
                        : isHoveredOnly
                        ? "fill-[#D6A23A]/40 text-[#B88424]"
                        : "fill-transparent text-[#B89040]/55 hover:text-[#B88424]"
                    }`}
                    strokeWidth={1.65}
                  />
                </button>
              );
            })}
          </div>

          {selectedRating !== null && (
            <p
              aria-live="polite"
              className="mt-0.5 font-serif-editorial italic text-xs text-[#8F4A56]/95"
            >
              {persistedToServer
                ? `Thank you — ${selectedRating} star${
                    selectedRating === 1 ? "" : "s"
                  } received.`
                : `Thank you — ${selectedRating} star${
                    selectedRating === 1 ? "" : "s"
                  } saved on this device.`}
            </p>
          )}
        </div>

        {/* Fixed Ahvaanam Logo, Category & Text-Only Website Link */}
        <div className="mt-3 flex flex-col items-center">
          <img
            src="/templates/blush-bliss/brand/ahvaanam-logo.webp"
            alt="Ahvaanam — Invite Beautifully"
            width={320}
            height={69}
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            className="w-32 sm:w-36 h-auto object-contain select-none"
          />

          <p className="mt-1 font-mono-tech text-[8.5px] tracking-[0.24em] text-[#24171D]/65 uppercase">
            DIGITAL WEDDING INVITATIONS
          </p>

          <a
            href="https://www.ahvaanam.in"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.22em] text-[#24171D]/85 no-underline hover:text-[#B88424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A23A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3E4E1] transition-colors"
          >
            <span>WWW.AHVAANAM.IN</span>
            <span aria-hidden="true" className="text-[11px] leading-none">
              ↗
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
