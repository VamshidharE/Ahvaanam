"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

interface MagnetButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  className?: string;
  ariaLabel?: string;
}

export function MagnetButton({
  children,
  onClick,
  href,
  target,
  rel,
  className = "",
  ariaLabel,
}: MagnetButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({ x: dx, y: dy });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  if (href) {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={reset}
        animate={{ x: offset.x, y: offset.y }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 320, damping: 22, mass: 0.4 }}
        className={`inline-flex items-center justify-center cursor-pointer touch-manipulation rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B8C0] ${className}`}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 320, damping: 22, mass: 0.4 }}
      className={`inline-flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer touch-manipulation rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B8C0] ${className}`}
    >
      {children}
    </motion.button>
  );
}
