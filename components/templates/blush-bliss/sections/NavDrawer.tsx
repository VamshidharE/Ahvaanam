"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";
import { useBlushBliss } from "../context";

interface NavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRsvp: () => void;
}

const LINKS: Array<{
  id: string;
  num: string;
  label: string;
  flag: "showHero" | "showDetails" | "showFamilies" | "showCelebrations" | "showGallery" | "showVenue" | "showClosing";
}> = [
  { id: "hero", num: "01", label: "INVITATION", flag: "showHero" },
  { id: "details", num: "02", label: "QUICK DETAILS", flag: "showDetails" },
  { id: "families", num: "03", label: "OUR FAMILIES", flag: "showFamilies" },
  { id: "celebrations", num: "04", label: "EVENTS", flag: "showCelebrations" },
  { id: "gallery", num: "05", label: "GALLERY", flag: "showGallery" },
  { id: "venue", num: "06", label: "VENUE / MAP", flag: "showVenue" },
  { id: "closing", num: "07", label: "CLOSING & RSVP", flag: "showClosing" },
];

/**
 * Navigation drawer restored verbatim from the original Blush & Bliss design.
 */
export function NavDrawer({ isOpen, onClose, onOpenRsvp }: NavDrawerProps) {
  const { data } = useBlushBliss();
  const { families, sections, rsvp } = data;
  const { firstSide, secondSide } = families;

  const visibleLinks = LINKS.filter((item) => sections[item.flag] !== false);

  const jump = (id: string) => {
    onClose();
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 180);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-[#2D1D24]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <motion.nav
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col justify-between bg-[#2D1D24] p-6 sm:p-8 text-[#FBF5F2] border-l border-[#E6B8C0]/15"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#E6B8C0] uppercase">
                {firstSide.firstName} &amp; {secondSide.firstName}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBF5F2] text-[#2D1D24] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="space-y-3 my-auto py-6">
              {visibleLinks.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => jump(item.id)}
                    className="group flex w-full items-baseline justify-between border-b border-[#E6B8C0]/15 pb-2 text-left cursor-pointer"
                  >
                    <span className="font-display text-3xl sm:text-4xl tracking-wide group-hover:text-[#E6B8C0] transition-colors">
                      {item.label}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#E6B8C0]/70">
                      {item.num}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {rsvp.enabled && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRsvp();
                }}
                className="flex w-full items-center justify-between rounded-full bg-[#B86B77] px-5 py-3.5 font-mono-tech text-[11px] tracking-[0.2em] text-[#FBF5F2] uppercase cursor-pointer hover:bg-[#8F4A56] transition-colors"
              >
                <span>RSVP NOW</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
