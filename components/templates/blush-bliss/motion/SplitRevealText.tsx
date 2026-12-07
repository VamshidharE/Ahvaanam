"use client";

import { useEffect, useRef, useState } from "react";
import { useBlushBliss } from "../context";

interface SplitRevealTextProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  mode?: "chars" | "words";
  delay?: number;
  stagger?: number;
  duration?: number;
  triggerOnScroll?: boolean;
  behindIndices?: number[];
  behindClassName?: string;
}

export function SplitRevealText({
  text,
  className = "",
  as: Tag = "div",
  mode = "chars",
  delay = 0,
  stagger = 0.032,
  duration = 0.65,
  triggerOnScroll = false,
  behindIndices = [],
  behindClassName = "",
}: SplitRevealTextProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { isEditorPreview } = useBlushBliss();
  const [revealed, setRevealed] = useState(!triggerOnScroll || isEditorPreview);

  useEffect(() => {
    if (!triggerOnScroll || isEditorPreview || revealed) return;
    const el = containerRef.current;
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
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [triggerOnScroll, isEditorPreview, revealed]);

  const tokens = mode === "chars" ? Array.from(text) : text.split(" ");
  const behindSet = new Set(behindIndices);

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={`inline-flex flex-wrap items-baseline ${className}`}
      aria-label={text}
    >
      {tokens.map((token, i) => {
        const isSpace = token === " ";
        const isBehind = behindSet.has(i);
        return (
          <span
            key={`${token}-${i}`}
            aria-hidden="true"
            className={`inline-block overflow-hidden align-bottom ${
              mode === "words" && i < tokens.length - 1 ? "mr-[0.26em]" : ""
            } ${isBehind ? behindClassName : ""}`}
          >
            <span
              className="split-token-inner inline-block transition-transform duration-500 ease-out"
              style={{
                transform: revealed ? "translate3d(0, 0%, 0)" : "translate3d(0, 105%, 0)",
                opacity: revealed ? 1 : 0,
                transitionDuration: `${duration}s`,
                transitionDelay: revealed ? `${delay + i * stagger}s` : "0s",
                transitionProperty: "transform, opacity",
              }}
            >
              {isSpace ? "\u00A0" : token}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
