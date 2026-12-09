"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Send, Star } from "lucide-react";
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
  const feedbackStorageKey = `ahvaanam-invitation-feedback-${clientId || "demo"}`;
  const feedbackIdStorageKey = `ahvaanam-invitation-feedback-id-${clientId || "demo"}`;
  const deviceKey = "ahvaanam_device_token";

  const footerRef = useRef<HTMLElement>(null);
  const starRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingRatingRequestRef = useRef<Promise<string | null> | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [justSelected, setJustSelected] = useState(false);
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [showFeedbackInput, setShowFeedbackInput] = useState(false);
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const displayNames = `${firstSide.firstName.toLowerCase()} & ${secondSide.firstName.toLowerCase()}`;

  const getOrCreateDeviceId = () => {
    let deviceId = window.localStorage.getItem(deviceKey) || "";
    if (!deviceId) {
      deviceId = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(deviceKey, deviceId);
    }
    return deviceId;
  };

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = Number(raw);
        if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 5) {
          setSelectedRating(parsed);
        }
      }
      const savedFb = window.localStorage.getItem(feedbackStorageKey);
      if (savedFb === "submitted") {
        setFeedbackSubmitted(true);
      }
      const savedFbId = window.localStorage.getItem(feedbackIdStorageKey);
      if (savedFbId) {
        setFeedbackId(savedFbId);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey, feedbackStorageKey, feedbackIdStorageKey]);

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
      if (!feedbackSubmitted) {
        setShowFeedbackInput(true);
      }
      try {
        window.localStorage.setItem(storageKey, String(value));
      } catch {
        // Ignore private browsing or storage errors cleanly
      }

      if (isLocalOrDemo) {
        return;
      }

      const reqPromise = (async (): Promise<string | null> => {
        try {
          if (pendingRatingRequestRef.current) {
            await pendingRatingRequestRef.current;
          }
          const deviceId = getOrCreateDeviceId();
          const currentFbId =
            feedbackId ||
            (() => {
              try {
                return window.localStorage.getItem(feedbackIdStorageKey);
              } catch {
                return null;
              }
            })();
          const res = await fetch(`/api/invitation/${clientId}/feedback`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              deviceId,
              rating: value,
              ...(currentFbId ? { feedbackId: currentFbId } : {}),
            }),
          });
          const json = await res.json().catch(() => null);
          if (res.ok && json?.feedback?.id) {
            const nextId = String(json.feedback.id);
            setFeedbackId(nextId);
            try {
              window.localStorage.setItem(feedbackIdStorageKey, nextId);
            } catch {
              // ignore
            }
            return nextId;
          }
        } catch {
          // Ignore transient network errors
        }
        return null;
      })();

      pendingRatingRequestRef.current = reqPromise;
      await reqPromise;
    },
    [clientId, feedbackId, feedbackIdStorageKey, feedbackSubmitted, isLocalOrDemo, storageKey]
  );

  const handleFeedbackSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = feedbackText.trim();
      if (!trimmed || isSendingFeedback) return;

      setIsSendingFeedback(true);
      try {
        if (!isLocalOrDemo) {
          const awaitedId = pendingRatingRequestRef.current
            ? await pendingRatingRequestRef.current
            : null;
          const deviceId = getOrCreateDeviceId();
          const currentFbId =
            awaitedId ||
            feedbackId ||
            (() => {
              try {
                return window.localStorage.getItem(feedbackIdStorageKey);
              } catch {
                return null;
              }
            })();
          const res = await fetch(`/api/invitation/${clientId}/feedback`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              deviceId,
              rating: selectedRating || 5,
              feedback: trimmed,
              ...(currentFbId ? { feedbackId: currentFbId } : {}),
            }),
          });
          const json = await res.json().catch(() => null);
          if (res.ok && json?.feedback?.id) {
            const nextId = String(json.feedback.id);
            setFeedbackId(nextId);
            try {
              window.localStorage.setItem(feedbackIdStorageKey, nextId);
            } catch {
              // ignore
            }
          }
        }
        try {
          window.localStorage.setItem(feedbackStorageKey, "submitted");
        } catch {
          // ignore
        }
        setFeedbackSubmitted(true);
        setShowFeedbackInput(false);
      } finally {
        setIsSendingFeedback(false);
      }
    },
    [
      clientId,
      feedbackId,
      feedbackIdStorageKey,
      feedbackStorageKey,
      feedbackText,
      isLocalOrDemo,
      isSendingFeedback,
      selectedRating,
    ]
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

        {/* Compact Gold 5-Star Rating & Feedback */}
        <div className="mt-3 flex flex-col items-center w-full">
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
              const isHovered =
                hoverRating !== null && starValue <= hoverRating;
              const isDirectHover = hoverRating === starValue;
              const isLit = isSelected || isHovered;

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
                  className={`group p-1.5 bg-transparent rounded transition-all duration-200 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-1 focus-visible:ring-offset-[#F6EAE7] ${
                    isDirectHover
                      ? "scale-125"
                      : starValue <= activeLevel
                      ? "scale-110"
                      : "hover:scale-125"
                  } ${justSelected && isSelected ? "scale-125" : ""}`}
                >
                  <Star
                    className={`h-[18px] w-[18px] transition-all duration-200 ease-out ${
                      isHovered
                        ? "fill-[#D4AF37] text-[#DFB759] drop-shadow-[0_0_12px_rgba(212,175,55,0.95)]"
                        : isLit
                        ? "fill-[#D4AF37] text-[#C49B27] drop-shadow-[0_0_8px_rgba(212,175,55,0.75)]"
                        : "fill-transparent text-[#B89040]/55 group-hover:fill-[#D4AF37]/80 group-hover:text-[#DFB759] group-hover:drop-shadow-[0_0_12px_rgba(212,175,55,0.95)]"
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
              {!isLocalOrDemo
                ? `Thank you — ${selectedRating} star${
                    selectedRating === 1 ? "" : "s"
                  } received.`
                : `Thank you — ${selectedRating} star${
                    selectedRating === 1 ? "" : "s"
                  } saved on this device.`}
            </p>
          )}

          {/* Feedback Input — Revealed below stars after rating */}
          {showFeedbackInput && !feedbackSubmitted && (
            <form
              onSubmit={handleFeedbackSubmit}
              className="mt-3 flex w-full max-w-sm items-center gap-2 animate-fadeIn"
            >
              <input
                type="text"
                placeholder="Share a wish or feedback... (optional)"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                maxLength={1000}
                className="flex-1 rounded-full border border-[#C49B27]/55 bg-[#2D1D24]/92 px-4 py-2 text-xs text-[#FBF5F2] placeholder-[#E2CEB8]/65 shadow-inner outline-none transition-colors focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/60 font-serif-editorial"
              />
              <button
                type="submit"
                disabled={isSendingFeedback || !feedbackText.trim()}
                aria-label="Send feedback"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                  feedbackText.trim()
                    ? "bg-gradient-to-r from-[#D4AF37] to-[#C49B27] text-[#2D1D24] shadow-[0_0_12px_rgba(212,175,55,0.4)] hover:scale-105 cursor-pointer"
                    : "bg-[#2D1D24]/45 text-[#E2CEB8]/55 cursor-not-allowed"
                }`}
              >
                <Send size={14} className={feedbackText.trim() ? "translate-x-[0.5px]" : ""} />
              </button>
            </form>
          )}

          {feedbackSubmitted && (
            <p
              aria-live="polite"
              className="mt-2 inline-flex items-center gap-1.5 font-serif-editorial italic text-xs text-[#8F4A56]"
            >
              <Check className="h-3.5 w-3.5 text-[#C49B27]" />
              <span>Feedback received with love! Thank you! ❤️</span>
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
