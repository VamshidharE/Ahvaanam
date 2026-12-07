"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PulseHeart from "./PulseHeart";
import { useBlushBliss } from "../context";

interface FloatingInvitationHeartProps {
  liked?: boolean;
  onToggleLike?: (
    nextLiked: boolean,
    origin?: { x: number; y: number }
  ) => void;
  pulseKey?: number;
  toastKey?: number;
}

/**
 * Floating "Like this invitation" control powered by PulseHeart.
 * Fixed in the bottom-right corner above mobile safe-area insets; syncs cleanly with
 * double-tap likes and shows a celebratory CSS-animated badge on like (zero framer-motion cost).
 */
export function FloatingInvitationHeart({
  liked: likedProp,
  onToggleLike,
  pulseKey = 0,
  toastKey = 0,
}: FloatingInvitationHeartProps = {}) {
  const { data, clientId } = useBlushBliss();
  const storageKey = clientId
    ? `wedding-invitation-liked-${clientId}`
    : "wedding-invitation-liked";
  const [innerLiked, setInnerLiked] = useState<boolean>(false);
  const [showToast, setShowToast] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isControlled = likedProp !== undefined;
  const liked = isControlled ? likedProp : innerLiked;

  useEffect(() => {
    if (isControlled) return;
    try {
      setInnerLiked(window.localStorage.getItem(storageKey) === "true");
    } catch {
      setInnerLiked(false);
    }
  }, [storageKey, isControlled]);

  const triggerLovedToast = useCallback(() => {
    setShowToast(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setShowToast(false);
    }, 1450);
  }, []);

  useEffect(() => {
    if (toastKey > 0) {
      triggerLovedToast();
    }
  }, [toastKey, triggerLovedToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const { firstSide, secondSide } = data.families;
  const coupleLabel = `${firstSide.firstName} and ${secondSide.firstName}`;

  const handleChange = useCallback(
    (nextLiked: boolean) => {
      let origin: { x: number; y: number } | undefined;
      if (wrapperRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect();
        origin = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      }

      if (nextLiked) {
        triggerLovedToast();
      } else {
        setShowToast(false);
      }

      if (onToggleLike) {
        onToggleLike(nextLiked, origin);
        return;
      }

      setInnerLiked(nextLiked);
      try {
        window.localStorage.setItem(storageKey, String(nextLiked));
      } catch {
        // Ignore storage quota errors gracefully
      }
    },
    [onToggleLike, storageKey, triggerLovedToast]
  );

  return (
    <div
      ref={wrapperRef}
      data-no-doubletap-like="true"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6 z-40"
      role="region"
      aria-label="Send love for this wedding invitation"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-full mb-2 whitespace-nowrap rounded-full border border-[#E6B8C0]/45 bg-[#2D1D24]/92 px-3 py-1 font-mono-tech text-[9px] tracking-[0.18em] text-[#FBF5F2] uppercase shadow-lg transition-all duration-300 ${
          showToast && liked
            ? "opacity-100 -translate-y-1.5 scale-100"
            : "opacity-0 translate-y-2 scale-90"
        }`}
      >
        Sent Love <span className="text-[#E07A8C]">♥</span>
      </div>

      <PulseHeart
        liked={liked}
        onChange={handleChange}
        pulseKey={pulseKey}
        showCount={false}
        size={26}
        corner={999}
        pillColor="rgba(45, 29, 36, 0.88)"
        idleColor="#FBF5F2"
        likedColor="#E07A8C"
        label={
          liked
            ? `Remove heart from ${coupleLabel} wedding invitation`
            : `Like ${coupleLabel} wedding invitation`
        }
        duration={560}
        dotSize={0.3}
        overshoot={1.7}
        beat={3}
        className="wedding-pulse-heart"
      />
    </div>
  );
}
