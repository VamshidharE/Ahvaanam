"use client";

import { useEffect, useRef, useCallback } from "react";
import { AnalyticsEventType, AnalyticsTrackPayload, DeviceType } from "./types";
import { ANALYTICS_CONFIG } from "./config";

function getDeviceType(): DeviceType {
  if (typeof window === "undefined") return "desktop";
  const width = window.innerWidth;
  const userAgent = navigator.userAgent.toLowerCase();
  const isMobileUa = /iphone|ipod|android.*mobile|windows.*phone|blackberry/i.test(userAgent);
  const isTabletUa = /ipad|android(?!.*mobile)|tablet/i.test(userAgent);

  if (isTabletUa || (width >= 640 && width <= 1024)) return "tablet";
  if (isMobileUa || width < 640) return "mobile";
  return "desktop";
}

function getOrCreateVisitorToken(): string {
  if (typeof window === "undefined") return "anon-visitor";
  try {
    let token = window.localStorage.getItem("ahvaanam_visitor_token");
    if (!token) {
      token =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
              const r = (Math.random() * 16) | 0;
              const v = c === "x" ? r : (r & 0x3) | 0x8;
              return v.toString(16);
            });
      window.localStorage.setItem("ahvaanam_visitor_token", token);
    }
    return token;
  } catch {
    return "anon-visitor";
  }
}

function getOrCreateSessionId(clientId: string): string {
  if (typeof window === "undefined") return "anon-session";
  const key = `ahvaanam_session_${clientId}`;
  try {
    let sid = window.sessionStorage.getItem(key);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
              const r = (Math.random() * 16) | 0;
              const v = c === "x" ? r : (r & 0x3) | 0x8;
              return v.toString(16);
            });
      window.sessionStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

function resolveSectionId(target: HTMLElement): string | null {
  const explicit = target.getAttribute("data-section-id");
  if (explicit) {
    const k = explicit.toLowerCase().trim();
    if (k === "families") return "family";
    return k;
  }

  const id = (target.id || "").toLowerCase();
  if (id && id !== "root" && id !== "app") {
    if (id === "home") return "hero";
    if (id === "families") return "family";
    return id;
  }

  const classList = Array.from(target.classList).map((c) => c.toLowerCase());
  const allClassStr = classList.join(" ");

  if (allClassStr.includes("hero")) return "hero";
  if (allClassStr.includes("story") || allClassStr.includes("announcement")) return "announcement";
  if (allClassStr.includes("events") || allClassStr.includes("ceremony")) return "events";
  if (allClassStr.includes("procession") || allClassStr.includes("baraat")) return "procession";
  if (allClassStr.includes("family") || allClassStr.includes("families")) return "family";
  if (allClassStr.includes("gallery")) return "gallery";
  if (allClassStr.includes("venue")) return "venue";
  if (allClassStr.includes("countdown")) return "countdown";
  if (allClassStr.includes("rsvp")) return "rsvp";
  if (allClassStr.includes("footer")) return "footer";

  return null;
}

export function useInvitationTracker(clientId: string) {
  const sessionIdRef = useRef<string>("");
  const deviceTypeRef = useRef<DeviceType>("desktop");
  const startTimeRef = useRef<number>(0);
  const durationSecondsRef = useRef<number>(0);
  const maxScrollDepthRef = useRef<number>(0);
  const recordedMilestonesRef = useRef<Set<number>>(new Set());
  const recordedSectionsRef = useRef<Set<string>>(new Set());
  const isInitializedRef = useRef(false);

  // Safe non-blocking beacon sender
  const sendPayload = useCallback(
    (payload: AnalyticsTrackPayload, useBeacon = false) => {
      try {
        if (!clientId) return;
        const endpoint = `/api/invitation/${clientId}/analytics/track`;
        const body = JSON.stringify(payload);

        if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
          const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
          navigator.sendBeacon(endpoint, blob);
        } else {
          fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
          }).catch(() => {
            // Silently ignore network failures to prevent UI disruptions
          });
        }
      } catch {
        // Silently swallow any synchronous tracking errors
      }
    },
    [clientId]
  );

  // Interaction tracking helper exposed to components
  const trackInteraction = useCallback(
    (eventType: AnalyticsEventType, sectionId?: string, eventData?: Record<string, any>) => {
      if (!sessionIdRef.current) return;
      sendPayload({
        session_id: sessionIdRef.current,
        device_type: deviceTypeRef.current,
        event_type: eventType,
        section_id: sectionId,
        event_data: eventData,
        duration_seconds: durationSecondsRef.current,
        scroll_depth: maxScrollDepthRef.current,
        completed: maxScrollDepthRef.current >= 100,
      });
    },
    [sendPayload]
  );

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !clientId ||
      window.location.search.includes("editor=1") ||
      isInitializedRef.current
    )
      return;
    isInitializedRef.current = true;

    const sid = getOrCreateSessionId(clientId);
    const visitorToken = getOrCreateVisitorToken();
    sessionIdRef.current = sid;
    deviceTypeRef.current = getDeviceType();
    startTimeRef.current = Date.now();

    // 1. Send initial session_start immediately (linked with visitor_token)
    sendPayload({
      session_id: sid,
      device_type: deviceTypeRef.current,
      event_type: "session_start",
      duration_seconds: 0,
      scroll_depth: 0,
      event_data: { visitor_token: visitorToken },
    });

    // 2. Active visible duration heartbeat
    let lastActiveTimestamp = Date.now();
    let lastTickTimestamp = Date.now();
    const handleUserActivity = () => {
      lastActiveTimestamp = Date.now();
    };

    const activityEvents = ["mousemove", "mousedown", "touchstart", "scroll", "keydown"];
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, handleUserActivity, { passive: true })
    );

    const heartbeatInterval = setInterval(() => {
      const now = Date.now();
      const deltaSeconds = Math.max(0, Math.round((now - lastTickTimestamp) / 1000));
      lastTickTimestamp = now;
      const idleTimeSeconds = (now - lastActiveTimestamp) / 1000;

      if (!document.hidden && idleTimeSeconds < ANALYTICS_CONFIG.MAX_IDLE_TIMEOUT_SECONDS) {
        durationSecondsRef.current += deltaSeconds;

        sendPayload({
          session_id: sid,
          device_type: deviceTypeRef.current,
          event_type: "session_ping",
          duration_seconds: durationSecondsRef.current,
          scroll_depth: maxScrollDepthRef.current,
          completed: maxScrollDepthRef.current >= 100,
        });
      }
    }, ANALYTICS_CONFIG.HEARTBEAT_INTERVAL_MS);

    // 3. Scroll depth & milestone tracking (debounced)
    let scrollTimeout: NodeJS.Timeout | null = null;

    const checkScrollMilestones = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const windowHeight = window.innerHeight;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        windowHeight
      );

      const totalScrollable = docHeight - windowHeight;
      const currentPercent =
        totalScrollable > 0 ? Math.min(100, Math.round((scrollY / totalScrollable) * 100)) : 100;

      if (currentPercent > maxScrollDepthRef.current) {
        maxScrollDepthRef.current = currentPercent;
      }

      // Check milestones
      ANALYTICS_CONFIG.SCROLL_MILESTONES.forEach((milestone) => {
        if (currentPercent >= milestone && !recordedMilestonesRef.current.has(milestone)) {
          recordedMilestonesRef.current.add(milestone);

          sendPayload({
            session_id: sid,
            device_type: deviceTypeRef.current,
            event_type: "scroll_milestone",
            scroll_depth: milestone,
            duration_seconds: durationSecondsRef.current,
            completed: milestone === 100,
            event_data: { milestone_percent: milestone },
          });
        }
      });
    };

    const handleScroll = () => {
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(checkScrollMilestones, 100);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Initial check on mount
    checkScrollMilestones();

    // 4. Section IntersectionObserver for section reach
    let observer: IntersectionObserver | null = null;
    let domMutationObserver: MutationObserver | null = null;
    let scan1: NodeJS.Timeout | null = null;
    let scan2: NodeJS.Timeout | null = null;
    let scan3: NodeJS.Timeout | null = null;
    let scanRaf: number | null = null;

    try {
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const target = entry.target as HTMLElement;
                const sectionId = resolveSectionId(target);

                if (sectionId && !recordedSectionsRef.current.has(sectionId)) {
                  recordedSectionsRef.current.add(sectionId);

                  sendPayload({
                    session_id: sid,
                    device_type: deviceTypeRef.current,
                    event_type: "section_view",
                    section_id: sectionId,
                    duration_seconds: durationSecondsRef.current,
                    scroll_depth: maxScrollDepthRef.current,
                  });
                }
              }
            });
          },
          { threshold: 0.05, rootMargin: "0px 0px -5% 0px" }
        );

        // Find and observe all section elements
        const observeSections = () => {
          if (scanRaf) cancelAnimationFrame(scanRaf);
          scanRaf = requestAnimationFrame(() => {
            const sectionEls = document.querySelectorAll(
              "section, [data-section-id], .invitation-section, .venue-panel, .rsvp-section, footer, .wedding-hero"
            );
            sectionEls.forEach((el) => observer?.observe(el));
          });
        };

        observeSections();
        // Periodic scans to catch late-rendered template sections
        scan1 = setTimeout(observeSections, 400);
        scan2 = setTimeout(observeSections, 1200);
        scan3 = setTimeout(observeSections, 2500);

        // Dynamic mutation observer so newly mounted template elements are discovered immediately
        if (typeof MutationObserver !== "undefined") {
          domMutationObserver = new MutationObserver(() => {
            observeSections();
          });
          domMutationObserver.observe(document.body, { childList: true, subtree: true });
        }
      }
    } catch {
      // IntersectionObserver fallback
    }

    // 5. Exit flush via pagehide/beforeunload
    const handlePageExit = () => {
      sendPayload(
        {
          session_id: sid,
          device_type: deviceTypeRef.current,
          event_type: "session_ping",
          duration_seconds: durationSecondsRef.current,
          scroll_depth: maxScrollDepthRef.current,
          completed: maxScrollDepthRef.current >= 100,
        },
        true
      );
    };

    // 6. Custom Event listener for global emitAnalyticsInteraction calls
    const handleCustomTrackEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{
        eventType: AnalyticsEventType;
        sectionId?: string;
        eventData?: Record<string, any>;
      }>;
      if (customEvent.detail && customEvent.detail.eventType) {
        trackInteraction(
          customEvent.detail.eventType,
          customEvent.detail.sectionId,
          customEvent.detail.eventData
        );
      }
    };

    window.addEventListener("ahvaanam_track_event", handleCustomTrackEvent);

    return () => {
      clearInterval(heartbeatInterval);
      if (scrollTimeout) clearTimeout(scrollTimeout);
      if (scan1) clearTimeout(scan1);
      if (scan2) clearTimeout(scan2);
      if (scan3) clearTimeout(scan3);
      if (scanRaf) cancelAnimationFrame(scanRaf);
      activityEvents.forEach((evt) => window.removeEventListener(evt, handleUserActivity));
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pagehide", handlePageExit);
      window.removeEventListener("beforeunload", handlePageExit);
      window.removeEventListener("ahvaanam_track_event", handleCustomTrackEvent);
      if (observer) observer.disconnect();
      if (domMutationObserver) domMutationObserver.disconnect();
    };
  }, [clientId, sendPayload, trackInteraction]);

  return { trackInteraction };
}

/**
 * Global helper that any client component can call to emit an analytics interaction event safely.
 */
export function emitAnalyticsInteraction(
  eventType: AnalyticsEventType,
  sectionId?: string,
  eventData?: Record<string, any>
) {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new CustomEvent("ahvaanam_track_event", {
          detail: { eventType, sectionId, eventData },
        })
      );
    } catch {
      // Ignore if CustomEvent dispatch fails
    }
  }
}

