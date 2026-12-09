"use client";

import "./styles/blush-bliss.css";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Alex_Brush,
  Bebas_Neue,
  Cormorant_Garamond,
  Noto_Serif_Devanagari,
  Plus_Jakarta_Sans,
  Space_Mono,
} from "next/font/google";
import type Lenis from "lenis";
import type { TemplateRenderProps } from "@/lib/template-engine/types";
import { BlushBlissProvider, type SelectedEditablePayload } from "./context";
import { mapInvitationConfigToBlushBliss } from "./adapter";
import { OpeningCurtain } from "./sections/OpeningCurtain";
import { HeroSection } from "./sections/HeroSection";
import { QuickDetailsSection } from "./sections/QuickDetailsSection";
import { OurFamiliesSection } from "./sections/OurFamiliesSection";
import { CelebrationsSection } from "./sections/CelebrationsSection";
import { CurvedArchBridge } from "./motion/CurvedArchBridge";
import { TiltedScrollRibbon } from "./motion/TiltedScrollRibbon";
import { FloatingInvitationHeart } from "./motion/FloatingInvitationHeart";
import { FloatingMusicButton } from "./motion/FloatingMusicButton";
import type { HeartBurstInstance } from "./motion/HeartCelebrationBurst";

const GallerySection = dynamic(
  () => import("./sections/GallerySection").then((m) => m.GallerySection),
  { ssr: true }
);
const VenueSection = dynamic(
  () => import("./sections/VenueSection").then((m) => m.VenueSection),
  { ssr: true }
);
const ClosingSection = dynamic(
  () => import("./sections/ClosingSection").then((m) => m.ClosingSection),
  { ssr: true }
);
const AhvaanamFooter = dynamic(
  () => import("./sections/AhvaanamFooter").then((m) => m.AhvaanamFooter),
  { ssr: true }
);
const NavDrawer = dynamic(
  () => import("./sections/NavDrawer").then((m) => m.NavDrawer),
  { ssr: false }
);
const RsvpDrawer = dynamic(
  () => import("./sections/RsvpDrawer").then((m) => m.RsvpDrawer),
  { ssr: false }
);
const HeartCelebrationBurst = dynamic(
  () => import("./motion/HeartCelebrationBurst").then((m) => m.HeartCelebrationBurst),
  { ssr: false }
);
const ButterflyCompanion = dynamic(
  () =>
    import("@/components/templates/pelli-pandiri/butterfly/ButterflyCompanion").then(
      (m) => m.ButterflyCompanion
    ),
  { ssr: false }
);

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bb-display",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-bb-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-bb-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-bb-mono",
  display: "swap",
});

const alexBrush = Alex_Brush({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bb-script",
  display: "swap",
});

const notoDevanagari = Noto_Serif_Devanagari({
  weight: ["400", "500"],
  subsets: ["devanagari", "latin"],
  variable: "--font-bb-devanagari",
  display: "swap",
});

function getByBindingPath(source: any, bindingPath: string): string {
  const parts = bindingPath.split(".");
  let cur: any = source;
  for (const key of parts) {
    if (cur === null || cur === undefined) return "";
    cur = cur[key];
  }
  return cur === null || cur === undefined ? "" : String(cur);
}

/**
 * Blush & Bliss Wedding Invitation Template.
 * Preserves the exact original D:\Blush & Bliss visual design, wave boundaries,
 * section flow, typography, and animations while binding cleanly to Ahvaanam.
 * Preview clicks only locate and select sidebar controls (never overlay inline text inputs).
 */
export function BlushBlissTemplate({
  data,
  clientId = "",
  isPreview = false,
  invitationData,
}: TemplateRenderProps) {
  const initialRaw = useMemo(() => {
    if (invitationData?.config && typeof invitationData.config === "object") {
      return invitationData.config;
    }
    if (invitationData && typeof invitationData === "object" && invitationData.weddingDetails) {
      return invitationData;
    }
    return {
      couple: {
        bride: { name: data?.couple?.bride?.name },
        groom: { name: data?.couple?.groom?.name },
        primarySide: data?.couple?.primarySide || "bride",
      },
      weddingDetails: {
        weddingDate: data?.wedding?.date,
        heading: data?.introduction?.eyebrow,
      },
    };
  }, [invitationData, data]);

  const [rawConfig, setRawConfig] = useState<any>(initialRaw);
  const rawConfigRef = useRef<any>(initialRaw);
  const [searchIsEditor, setSearchIsEditor] = useState(false);

  useEffect(() => {
    setRawConfig(initialRaw);
    rawConfigRef.current = initialRaw;
  }, [initialRaw]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSearchIsEditor(window.location.search.includes("editor=1"));
    }
  }, []);

  const isEditorPreview = Boolean(isPreview) || searchIsEditor;
  const resolvedClientId = clientId || invitationData?.id || "";

  const normalized = useMemo(
    () => mapInvitationConfigToBlushBliss(rawConfig, resolvedClientId),
    [rawConfig, resolvedClientId]
  );

  const [entered, setEntered] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [hasRsvped, setHasRsvped] = useState(false);
  const [selectedBindingPath, setSelectedBindingPath] = useState<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const likeStorageKey = resolvedClientId
    ? `wedding-invitation-liked-${resolvedClientId}`
    : "wedding-invitation-liked";
  const [liked, setLiked] = useState(false);
  const likedRef = useRef(false);
  const [heartBursts, setHeartBursts] = useState<HeartBurstInstance[]>([]);
  const [heartPulseKey, setHeartPulseKey] = useState(0);
  const [heartToastKey, setHeartToastKey] = useState(0);
  const burstSeqRef = useRef(1);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastTapRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastTouchDoubleTapAtRef = useRef(0);

  const isLocalOrDemoInvite =
    !resolvedClientId ||
    resolvedClientId.startsWith("demo-") ||
    resolvedClientId === "demo" ||
    resolvedClientId.startsWith("preview") ||
    isEditorPreview;

  const getOrCreateVisitorToken = useCallback(() => {
    try {
      let token = window.localStorage.getItem("ahvaanam_visitor_token") || "";
      if (!token) {
        token =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `vis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        window.localStorage.setItem("ahvaanam_visitor_token", token);
      }
      return token;
    } catch {
      return `vis_${Date.now()}`;
    }
  }, []);

  useEffect(() => {
    let initialLiked = false;
    try {
      initialLiked = window.localStorage.getItem(likeStorageKey) === "true";
    } catch {
      initialLiked = false;
    }
    likedRef.current = initialLiked;
    setLiked(initialLiked);

    if (!isLocalOrDemoInvite) {
      const token = getOrCreateVisitorToken();
      fetch(
        `/api/invitation/${resolvedClientId}/like?visitor_token=${encodeURIComponent(token)}`
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((resData) => {
          if (resData && typeof resData.liked === "boolean") {
            const merged = resData.liked || initialLiked;
            likedRef.current = merged;
            setLiked(merged);
            try {
              window.localStorage.setItem(likeStorageKey, String(merged));
            } catch {
              // ignore
            }
          }
        })
        .catch(() => {
          // ignore network errors silently
        });
    }
  }, [likeStorageKey, isLocalOrDemoInvite, resolvedClientId, getOrCreateVisitorToken]);

  const spawnHeartBurst = useCallback((x: number, y: number) => {
    const id = burstSeqRef.current++;
    setHeartBursts((prev) => [...prev.slice(-5), { id, x, y }]);
  }, []);

  const removeHeartBurst = useCallback((id: number) => {
    setHeartBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const persistLikeAction = useCallback(
    (action: "like" | "unlike", source: "heart_button" | "double_tap") => {
      if (isLocalOrDemoInvite) return;
      const visitorToken = getOrCreateVisitorToken();
      fetch(`/api/invitation/${resolvedClientId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          visitor_token: visitorToken,
          source,
        }),
        keepalive: true,
      }).catch(() => {
        // ignore network errors silently
      });
    },
    [isLocalOrDemoInvite, resolvedClientId, getOrCreateVisitorToken]
  );

  const handleToggleLike = useCallback(
    (nextLiked: boolean, origin?: { x: number; y: number }) => {
      likedRef.current = nextLiked;
      setLiked(nextLiked);
      try {
        window.localStorage.setItem(likeStorageKey, String(nextLiked));
      } catch {
        // ignore
      }
      if (nextLiked) {
        const bx =
          origin?.x ?? (typeof window !== "undefined" ? window.innerWidth - 46 : 300);
        const by =
          origin?.y ?? (typeof window !== "undefined" ? window.innerHeight - 46 : 300);
        spawnHeartBurst(bx, by);
        setHeartToastKey((k) => k + 1);
      }
      persistLikeAction(nextLiked ? "like" : "unlike", "heart_button");
    },
    [likeStorageKey, spawnHeartBurst, persistLikeAction]
  );

  const triggerLikeFromDoubleTap = useCallback(
    (clientX: number, clientY: number) => {
      try {
        window.getSelection()?.removeAllRanges();
      } catch {
        // ignore selection clearing errors
      }
      spawnHeartBurst(clientX, clientY);
      setHeartPulseKey((k) => k + 1);
      setHeartToastKey((k) => k + 1);

      if (!likedRef.current) {
        likedRef.current = true;
        setLiked(true);
        try {
          window.localStorage.setItem(likeStorageKey, "true");
        } catch {
          // ignore
        }
        persistLikeAction("like", "double_tap");
      }
    },
    [likeStorageKey, spawnHeartBurst, persistLikeAction]
  );

  const showOpeningCurtain =
    normalized.hero.showOpeningCurtain && !isEditorPreview;

  useEffect(() => {
    if (!showOpeningCurtain) {
      setEntered(true);
    }
  }, [showOpeningCurtain]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(`rsvp_${resolvedClientId || "demo"}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.submitted) setHasRsvped(true);
      }
    } catch {
      // ignore
    }
  }, [resolvedClientId]);

  // Persistent single postMessage listener for live preview config & sidebar locate sync
  useEffect(() => {
    if (!isEditorPreview || typeof window === "undefined") return;

    const targetOrigin = window.location.origin;
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          { type: "PREVIEW_READY", templateId: "blush-bliss" },
          targetOrigin
        );
      }
    } catch {
      // ignore cross-origin guard
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data;
      if (!msg || typeof msg !== "object") return;

      if (msg.type === "UPDATE_CONFIG" && msg.config) {
        const nextCfg =
          msg.config && typeof msg.config === "object" && "config" in msg.config && msg.config.config
            ? msg.config.config
            : msg.config;
        if (nextCfg && typeof nextCfg === "object") {
          rawConfigRef.current = nextCfg;
          setRawConfig(nextCfg);
        }
      } else if (msg.type === "REQUEST_FIELD_FOCUS" && msg.bindingPath) {
        const bindingPath = String(msg.bindingPath);
        setSelectedBindingPath(bindingPath);
        const el = document.querySelector(
          `[data-binding-path="${CSS.escape(bindingPath)}"]`
        ) as HTMLElement | null;
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } else if (msg.type === "PREVIEW_DESELECT") {
        setSelectedBindingPath(null);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isEditorPreview]);

  const handleSelectEditable = useCallback((payload: SelectedEditablePayload) => {
    setSelectedBindingPath(payload.bindingPath);
    if (typeof window !== "undefined" && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: "PREVIEW_ELEMENT_SELECTED",
          bindingPath: payload.bindingPath,
          sectionId: payload.sectionId,
          label: payload.label,
          fieldKind: payload.fieldKind,
        },
        window.location.origin
      );
    }
  }, []);

  // Sync Lenis smooth scrolling on desktop fine-pointer devices cleanly after hydration; preserve 60fps native touch scrolling on mobile
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReduced || isTouchDevice) {
      return;
    }

    let cancelled = false;
    let lenisInstance: Lenis | null = null;
    let rafId = 0;

    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;
      lenisInstance = new LenisCtor({
        duration: 0.95,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenisInstance;

      const raf = (time: number) => {
        if (cancelled) return;
        lenisInstance?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      lenisInstance?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause background scroll while modal/drawer is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (rsvpOpen || navOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [rsvpOpen, navOpen]);

  const orderedMiddleSections = useMemo(() => {
    const defaultMiddle = ["details", "families", "celebrations", "gallery", "venue", "closing"];
    const custom = (normalized.sectionOrder || []).filter((id) =>
      defaultMiddle.includes(id)
    );
    const missing = defaultMiddle.filter((id) => !custom.includes(id));
    return [...custom, ...missing];
  }, [normalized.sectionOrder]);

  const visibleMiddleSections = useMemo(() => {
    return orderedMiddleSections.filter((id) => {
      if (id === "details") return normalized.sections.showDetails;
      if (id === "families") return normalized.sections.showFamilies;
      if (id === "celebrations") return normalized.sections.showCelebrations;
      if (id === "gallery") return normalized.sections.showGallery;
      if (id === "venue") return normalized.sections.showVenue;
      if (id === "closing") return normalized.sections.showClosing;
      return false;
    });
  }, [orderedMiddleSections, normalized.sections]);

  const sectionBg = (id?: string) => {
    if (id === "details" || id === "venue") return "#F3E4E1";
    if (id === "celebrations") return "#2D1D24";
    return "#FBF5F2";
  };

  const renderSection = (sectionId: string, idx: number) => {
    const prevId = idx > 0 ? visibleMiddleSections[idx - 1] : undefined;
    const nextId =
      idx < visibleMiddleSections.length - 1
        ? visibleMiddleSections[idx + 1]
        : undefined;

    switch (sectionId) {
      case "details":
        return <QuickDetailsSection key="details" />;
      case "families":
        return <OurFamiliesSection key="families" />;
      case "celebrations":
        return (
          <React.Fragment key="celebrations">
            {/* Organic Petal Wave into Celebrations */}
            <CurvedArchBridge
              topBg={sectionBg(prevId || "families")}
              bottomBg="#2D1D24"
              strokeColor="#B86B77"
            />
            <CelebrationsSection
              allRawEvents={
                Array.isArray(rawConfig?.events) ? rawConfig.events : undefined
              }
            />
            {/* Organic Petal Wave into Gallery */}
            <CurvedArchBridge
              topBg="#462E38"
              bottomBg={sectionBg(nextId || "gallery")}
              strokeColor="#E6B8C0"
            />
          </React.Fragment>
        );
      case "gallery":
        return <GallerySection key="gallery" />;
      case "venue":
        return <VenueSection key="venue" />;
      case "closing":
        return (
          <ClosingSection
            key="closing"
            onOpenRsvp={() => setRsvpOpen(true)}
            hasRsvped={hasRsvped}
          />
        );
      default:
        return null;
    }
  };

  const providerValue = useMemo(
    () => ({
      data: normalized,
      clientId: resolvedClientId,
      isEditorPreview,
      selectedBindingPath,
      onSelectEditable: handleSelectEditable,
    }),
    [
      normalized,
      resolvedClientId,
      isEditorPreview,
      selectedBindingPath,
      handleSelectEditable,
    ]
  );

  const fontClassNames = `${bebasNeue.variable} ${cormorantGaramond.variable} ${plusJakartaSans.variable} ${spaceMono.variable} ${alexBrush.variable} ${notoDevanagari.variable}`;

  const isDoubleTapIgnoredTarget = (target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (!el || typeof el.closest !== "function") return false;
    return Boolean(
      el.closest(
        'a, button, input, textarea, select, label, [role="dialog"], [role="button"], [data-no-doubletap-like]'
      )
    );
  };

  const handleRootDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isEditorPreview || rsvpOpen || navOpen) return;
    if (Date.now() - lastTouchDoubleTapAtRef.current < 400) return;
    if (isDoubleTapIgnoredTarget(e.target)) return;
    triggerLikeFromDoubleTap(e.clientX, e.clientY);
  };

  const handleRootTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isEditorPreview || rsvpOpen || navOpen) return;
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  };

  const handleRootTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isEditorPreview || rsvpOpen || navOpen) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    if (isDoubleTapIgnoredTarget(e.target)) return;

    const touch = e.changedTouches[0];
    const now = Date.now();
    // Ignore drags/scrolls
    if (Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 16) return;
    if (now - start.time > 280) return;

    const prevTap = lastTapRef.current;
    if (
      prevTap &&
      now - prevTap.time >= 40 &&
      now - prevTap.time <= 340 &&
      Math.hypot(touch.clientX - prevTap.x, touch.clientY - prevTap.y) <= 44
    ) {
      lastTapRef.current = null;
      lastTouchDoubleTapAtRef.current = now;
      triggerLikeFromDoubleTap(touch.clientX, touch.clientY);
    } else {
      lastTapRef.current = { x: touch.clientX, y: touch.clientY, time: now };
    }
  };

  return (
    <BlushBlissProvider value={providerValue}>
      <div
        className={`blush-bliss-root ${fontClassNames} min-h-screen bg-[#2D1D24] text-[#FBF5F2] overflow-x-clip ${
          isEditorPreview ? "blush-bliss-editor-mode" : ""
        }`}
        onClick={
          isEditorPreview
            ? () => {
                setSelectedBindingPath(null);
              }
            : undefined
        }
        onMouseDown={(e) => {
          if (
            !isEditorPreview &&
            !rsvpOpen &&
            !navOpen &&
            e.detail >= 2 &&
            !isDoubleTapIgnoredTarget(e.target)
          ) {
            e.preventDefault();
          }
        }}
        onDoubleClick={handleRootDoubleClick}
        onTouchStart={handleRootTouchStart}
        onTouchEnd={handleRootTouchEnd}
      >
        {showOpeningCurtain && (
          <OpeningCurtain onComplete={() => setEntered(true)} />
        )}

        <main>
          {/* 1. Wedding Hero */}
          {normalized.sections.showHero && (
            <HeroSection
              onOpenRsvp={() => setRsvpOpen(true)}
              onOpenNav={() => setNavOpen(true)}
              ready={entered}
            />
          )}

          {/* Transition Ribbon bridging Hero to Quick Details (matches original App.tsx) */}
          {normalized.sections.showHero && (
            <div className="relative z-30 -my-4 sm:-my-6 bg-gradient-to-b from-[#2D1D24] via-[#2D1D24] to-[#F3E4E1]">
              <TiltedScrollRibbon />
            </div>
          )}

          {/* 2–7. Ordered Invitation Sections with Original Wave Bridges */}
          {visibleMiddleSections.map((id, idx) => renderSection(id, idx))}
        </main>

        {/* 8. Dedicated Ahvaanam Branded Footer & Rating */}
        {normalized.sections.showFooter && <AhvaanamFooter />}

        {normalized.rsvp.enabled && (
          <RsvpDrawer
            isOpen={rsvpOpen}
            onClose={() => setRsvpOpen(false)}
            onSuccess={() => setHasRsvped(true)}
          />
        )}

        <NavDrawer
          isOpen={navOpen}
          onClose={() => setNavOpen(false)}
          onOpenRsvp={() => setRsvpOpen(true)}
        />

        {/* Floating Background Music Control */}
        {normalized.music.enabled && normalized.music.file && (
          <FloatingMusicButton
            src={normalized.music.file}
            autoplay={normalized.music.autoplay}
            volume={normalized.music.volume}
            isEditorPreview={isEditorPreview}
          />
        )}

        {/* Floating Heart Appreciation Button */}
        <FloatingInvitationHeart
          liked={liked}
          onToggleLike={handleToggleLike}
          pulseKey={heartPulseKey}
          toastKey={heartToastKey}
        />

        {/* Optional Interactive 3D Butterfly Companion */}
        {normalized.hero.showButterfly && <ButterflyCompanion />}

        {/* Celebratory Like Heart Burst Overlay */}
        {heartBursts.map((burst) => (
          <HeartCelebrationBurst
            key={burst.id}
            burst={burst}
            onDone={removeHeartBurst}
          />
        ))}
      </div>
    </BlushBlissProvider>
  );
}
