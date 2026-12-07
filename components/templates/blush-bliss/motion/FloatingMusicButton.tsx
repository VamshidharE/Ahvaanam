"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2 } from "lucide-react";

interface FloatingMusicButtonProps {
  src: string;
  autoplay?: boolean;
  volume?: number;
  isEditorPreview?: boolean;
}

/**
 * Floating Music Control Pill matching the Blush & Bliss frosted aesthetic:
 * - Attempts best-effort autoplay on mount unless disabled or in editor preview.
 * - Never falsely displays "playing" if browser autoplay is blocked; shows a subtle "Tap for music" prompt instead.
 * - Pauses automatically via Page Visibility API (`document.hidden`) and `pagehide`,
 *   remaining paused when returning until the guest explicitly resumes.
 */
export function FloatingMusicButton({
  src,
  autoplay = true,
  volume = 0.7,
  isEditorPreview = false,
}: FloatingMusicButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Apply volume updates immediately
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, volume));
  }, [volume]);

  // Attempt best-effort autoplay on initial load (only outside editor preview)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;

    audio.volume = Math.max(0, Math.min(1, volume));

    if (isEditorPreview || !autoplay || document.hidden) {
      audio.pause();
      setIsPlaying(false);
      setAutoplayBlocked(false);
      return;
    }

    let cancelled = false;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (cancelled || document.hidden) {
            audio.pause();
            if (!cancelled) setIsPlaying(false);
            return;
          }
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {
          if (cancelled) return;
          setIsPlaying(false);
          setAutoplayBlocked(true);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [src, autoplay, isEditorPreview]); // intentionally not re-triggering autoplay on volume tweak

  // Page Visibility API & lifecycle guard: pause whenever tab/window is hidden or unloaded
  useEffect(() => {
    const pauseImmediately = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        audio.pause();
      }
      setIsPlaying(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseImmediately();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", pauseImmediately);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", pauseImmediately);
    };
  }, []);

  const handleToggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    setHasInteracted(true);

    if (audio.paused) {
      try {
        audio.volume = Math.max(0, Math.min(1, volume));
        await audio.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
      } catch {
        setIsPlaying(false);
        setAutoplayBlocked(true);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
      setAutoplayBlocked(false);
    }
  }, [src, volume]);

  if (!src) return null;

  return (
    <div
      className="fixed left-4 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:left-6 sm:bottom-6 z-40"
      role="region"
      aria-label="Background wedding music control"
    >
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <button
        type="button"
        onClick={handleToggle}
        aria-label={isPlaying ? "Pause wedding music" : "Play wedding music"}
        aria-pressed={isPlaying}
        className="group inline-flex items-center gap-2 rounded-full p-2 sm:px-3.5 sm:py-2 text-[#FBF5F2] border border-[#E6B8C0]/35 bg-[#2D1D24]/88 backdrop-blur-md shadow-[0_10px_26px_-6px_rgba(24,12,17,0.48)] hover:border-[#E6B8C0]/65 hover:bg-[#3A242D]/95 transition-all cursor-pointer"
      >
        <span className="relative flex h-7 w-7 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-[#B86B77] text-[#FBF5F2] shrink-0">
          {autoplayBlocked && !hasInteracted && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#E6B8C0]/55 animate-ping"
            />
          )}
          {isPlaying ? (
            <Pause className="relative h-3.5 w-3.5" />
          ) : autoplayBlocked ? (
            <Volume2 className="relative h-3.5 w-3.5" />
          ) : (
            <Play className="relative h-3.5 w-3.5 translate-x-[0.5px]" />
          )}
        </span>

        {isPlaying ? (
          <span className="hidden sm:flex items-center gap-1.5 pr-1">
            {/* Subtle animated equalizer bars while playing */}
            <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
              <span className="w-[2px] bg-[#E6B8C0] rounded-full animate-pulse h-2" />
              <span className="w-[2px] bg-[#E6B8C0] rounded-full animate-pulse h-3 [animation-delay:150ms]" />
              <span className="w-[2px] bg-[#E6B8C0] rounded-full animate-pulse h-1.5 [animation-delay:300ms]" />
            </span>
            <span className="font-mono-tech text-[9.5px] tracking-[0.16em] uppercase text-[#E6B8C0]">
              Playing
            </span>
          </span>
        ) : (
          <span
            className={`${
              autoplayBlocked && !hasInteracted ? "flex" : "hidden sm:flex"
            } items-center gap-1.5 pr-1`}
          >
            <Music className="h-3 w-3 text-[#E6B8C0]/80" />
            <span className="font-mono-tech text-[9.5px] tracking-[0.16em] uppercase text-[#FBF5F2]/90">
              {autoplayBlocked && !hasInteracted ? "Tap for Music" : "Play Music"}
            </span>
          </span>
        )}
      </button>
    </div>
  );
}
