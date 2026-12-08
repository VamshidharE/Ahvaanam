"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Calendar, Clock, MapPin, Menu } from "lucide-react";
import { MagnetButton } from "../motion/MagnetButton";
import { HeroAtmosphereCanvas } from "../motion/HeroAtmosphereCanvas";
import { FloatingHeroFlowers } from "../motion/FloatingHeroFlowers";
import { BotanicalOutline } from "../motion/BotanicalOutline";
import { useBlushBliss } from "../context";
import { EditableSlot } from "../EditableSlot";

interface HeroSectionProps {
  onOpenRsvp: () => void;
  onOpenNav?: () => void;
  ready?: boolean;
}

/**
 * Section 1: Wedding Hero with Asymmetric Floral Arch Framing.
 * Zero initial GSAP blocking on mount; scroll parallax attaches lazily on desktop fine pointers.
 */
export function HeroSection({ onOpenRsvp, onOpenNav, ready = true }: HeroSectionProps) {
  const { data, isEditorPreview } = useBlushBliss();
  const sectionRef = useRef<HTMLElement>(null);
  const archLeftRef = useRef<HTMLDivElement>(null);
  const archRightRef = useRef<HTMLDivElement>(null);
  const cutoutRef = useRef<HTMLDivElement>(null);
  const wordBackRef = useRef<HTMLDivElement>(null);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    setPrefersReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const entranceRevealed = isEditorPreview || prefersReduced || ready;

  const { invitation, families, hero, sections, rsvp } = data;
  const { firstSide, secondSide, primarySide } = families;
  const firstRole = primarySide === "groom" ? "groom" : "bride";
  const secondRole = primarySide === "groom" ? "bride" : "groom";

  const visibleNavItems = [
    { id: "hero", label: "Invitation", visible: sections.showHero !== false },
    { id: "details", label: "Details", visible: sections.showDetails !== false },
    { id: "families", label: "Families", visible: sections.showFamilies !== false },
    { id: "celebrations", label: "Events", visible: sections.showCelebrations !== false },
    { id: "gallery", label: "Gallery", visible: sections.showGallery !== false },
    { id: "venue", label: "Venue / Map", visible: sections.showVenue !== false },
  ].filter((item) => item.visible);

  // Lazy desktop-only scroll parallax so initial Hero LCP/TBT incurs 0ms GSAP startup
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isEditorPreview) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let cancelled = false;
    let revertFn: (() => void) | undefined;

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
        ([{ default: gsap }, { ScrollTrigger }]) => {
          if (cancelled || !sectionRef.current) return;
          gsap.registerPlugin(ScrollTrigger);
          const ctx = gsap.context(() => {
            gsap.to(archLeftRef.current, {
              yPercent: -18,
              xPercent: -6,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
            });
            gsap.to(archRightRef.current, {
              yPercent: -22,
              xPercent: 6,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
            });
            gsap.to(wordBackRef.current, {
              yPercent: -10,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
            });
            gsap.to(cutoutRef.current, {
              yPercent: -6,
              scale: 1.03,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
            });
          }, el);
          revertFn = () => ctx.revert();
        }
      );
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      revertFn?.();
    };
  }, [isEditorPreview]);

  const topLine = Array.from(firstSide.firstName);
  const bottomLine = Array.from(secondSide.firstName);

  const renderCoupleWordmark = () => {
    const mainTextClass = "text-[#FBF5F2] hero-name-outline";
    const subMobileTextClass = "text-[#FBF5F2]/95 hero-name-outline";
    const wedsTextClass = "text-[#E6B8C0]/95";
    const shadowClass = "drop-shadow-[0_6px_30px_rgba(45,29,36,0.5)]";
    const mobileShadowClass = "drop-shadow-[0_4px_24px_rgba(45,29,36,0.55)]";

    const wedsStyle = (delaySec: number): React.CSSProperties => ({
      transform: entranceRevealed ? "translate3d(0, 0%, 0)" : "translate3d(0, 115%, 0)",
      opacity: entranceRevealed ? 1 : 0,
      transitionProperty: "transform, opacity",
      transitionDuration: "0.82s",
      transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      transitionDelay: entranceRevealed ? `${delaySec}s` : "0s",
    });

    const firstWord = (
      <span className="inline-flex">
        {topLine.map((ch, idx) => (
          <span key={`w1-${idx}`} className="inline-block overflow-hidden">
            <span
              className="hero-letter-inner inline-block"
              style={wedsStyle(0.14 + idx * 0.032)}
            >
              {ch}
            </span>
          </span>
        ))}
      </span>
    );

    const wedsOffset = 0.14 + topLine.length * 0.032;

    const secondWord = (
      <span className="inline-flex">
        {bottomLine.map((ch, idx) => (
          <span key={`w2-${idx}`} className="inline-block overflow-hidden">
            <span
              className="hero-letter-inner inline-block"
              style={wedsStyle(wedsOffset + 0.04 + idx * 0.032)}
            >
              {ch}
            </span>
          </span>
        ))}
      </span>
    );

    return (
      <>
        {/* Mobile stacked monumental names */}
        <div className="flex flex-col items-center md:hidden w-full leading-[0.84]">
          <EditableSlot
            bindingPath={`couple.${firstRole}.firstName`}
            sectionId="weddingDetails"
            label={`${firstRole === "bride" ? "Bride" : "Groom"} Hero Name`}
            currentValue={firstSide.firstName}
            as="div"
            className="w-full"
          >
            <div
              className={`flex justify-center w-full font-display text-[25vw] sm:text-[22vw] tracking-[-0.02em] ${mainTextClass} ${mobileShadowClass}`}
            >
              {firstWord}
            </div>
          </EditableSlot>

          <div className="my-0.5 flex items-center justify-center">
            <span className="inline-block overflow-hidden px-1">
              <span
                className={`hero-letter-inner inline-block font-script-weds lowercase text-[8.5vw] sm:text-[7vw] leading-none ${wedsTextClass}`}
                style={wedsStyle(wedsOffset)}
              >
                weds
              </span>
            </span>
          </div>

          <div
            className={`flex items-center justify-center w-full font-display text-[24vw] sm:text-[21vw] tracking-[-0.02em] ${subMobileTextClass} ${mobileShadowClass}`}
          >
            <EditableSlot
              bindingPath={`couple.${secondRole}.firstName`}
              sectionId="weddingDetails"
              label={`${secondRole === "bride" ? "Bride" : "Groom"} Hero Name`}
              currentValue={secondSide.firstName}
              className="inline-flex"
            >
              {secondWord}
            </EditableSlot>
          </div>
        </div>

        {/* Desktop single-line monumental names */}
        <div
          className={`hidden md:flex items-center justify-center w-full font-display text-[13.6vw] leading-[0.82] tracking-[-0.02em] ${mainTextClass} ${shadowClass}`}
        >
          <EditableSlot
            bindingPath={`couple.${firstRole}.firstName`}
            sectionId="weddingDetails"
            label={`${firstRole === "bride" ? "Bride" : "Groom"} Hero Name`}
            currentValue={firstSide.firstName}
            className="inline-flex"
          >
            {firstWord}
          </EditableSlot>
          <span className="inline-block overflow-hidden px-1 -translate-y-[0.46em]">
            <span
              className={`hero-letter-inner inline-block font-script-weds lowercase text-[4vw] leading-none ${wedsTextClass} font-normal mx-[0.24em] tracking-normal`}
              style={wedsStyle(wedsOffset)}
            >
              weds
            </span>
          </span>
          <EditableSlot
            bindingPath={`couple.${secondRole}.firstName`}
            sectionId="weddingDetails"
            label={`${secondRole === "bride" ? "Bride" : "Groom"} Hero Name`}
            currentValue={secondSide.firstName}
            className="inline-flex"
          >
            {secondWord}
          </EditableSlot>
        </div>
      </>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-section-id="hero"
      className="relative min-h-[100svh] w-full overflow-hidden bg-gradient-to-b from-[#2D1D24] via-[#3A242D] to-[#2D1D24] text-[#FBF5F2] flex flex-col justify-between pb-10 md:pb-12"
    >
      {/* Floating WebGL Blush Petals + Organic Floating Hero Flowers */}
      <HeroAtmosphereCanvas variant="dark" className="absolute inset-0 z-0" />
      <FloatingHeroFlowers />
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] md:w-[640px] md:h-[640px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(184, 107, 119, 0.2) 0%, rgba(184, 107, 119, 0.08) 42%, transparent 72%)",
          }}
        />
        <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] md:w-[560px] md:h-[560px] rounded-full border border-[#E6B8C0]/16" />
        <BotanicalOutline
          variant="garland"
          strokeColor="#E6B8C0"
          scrub={false}
          className="absolute left-1/2 -translate-x-1/2 top-[13%] w-[320px] sm:w-[520px] md:w-[700px] opacity-45"
        />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-40 flex items-center justify-between px-4 sm:px-6 md:px-10 pt-4 sm:pt-5">
        <a
          href="#hero"
          className="inline-flex items-center gap-1.5 font-display text-xl md:text-2xl tracking-wide text-[#FBF5F2] focus:outline-none"
        >
          <EditableSlot
            bindingPath={`couple.${firstRole}.firstName`}
            sectionId="weddingDetails"
            label={`${firstRole === "bride" ? "Bride" : "Groom"} Display Name`}
            currentValue={firstSide.firstName}
          >
            <span>{firstSide.firstName}</span>
          </EditableSlot>
          <span className="inline-flex h-4 w-4 items-center justify-center text-[#E6B8C0] text-sm">❀</span>
          <EditableSlot
            bindingPath={`couple.${secondRole}.firstName`}
            sectionId="weddingDetails"
            label={`${secondRole === "bride" ? "Bride" : "Groom"} Display Name`}
            currentValue={secondSide.firstName}
          >
            <span>{secondSide.firstName}</span>
          </EditableSlot>
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-5 font-mono-tech text-[10px] tracking-[0.2em] text-[#FBF5F2]/85 uppercase"
        >
          {visibleNavItems.map((item, idx) => (
            <Fragment key={item.id}>
              {idx > 0 && <span className="text-[#B86B77]">·</span>}
              <a href={`#${item.id}`} className="hover:text-[#E6B8C0] transition-colors">
                {item.label}
              </a>
            </Fragment>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {rsvp.enabled && (
            <button
              type="button"
              onClick={onOpenRsvp}
              className="rounded-full border border-[#E6B8C0]/45 bg-[#B86B77]/25 px-3.5 py-1.5 font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#FBF5F2] hover:bg-[#B86B77] transition-colors cursor-pointer min-h-[36px]"
            >
              RSVP
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FBF5F2] text-[#2D1D24] hover:bg-[#E6B8C0] transition-colors cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Ganesh Mantra + Primary Family Intro Header */}
      <div className="relative z-30 mx-auto max-w-5xl px-4 pt-2 md:pt-3 text-center">
        {invitation.mantra && (
          <p className="hero-meta-item font-devanagari text-[13px] sm:text-[15px] tracking-[0.06em] text-[#E6B8C0]/90 mb-0.5 leading-snug">
            <EditableSlot
              bindingPath="weddingDetails.mantra"
              sectionId="weddingDetails"
              label="Ganesh Mantra"
              currentValue={invitation.mantra}
            >
              <span>{invitation.mantra}</span>
            </EditableSlot>
          </p>
        )}
        <p className="hero-meta-item font-mono-tech text-[10px] sm:text-[11px] tracking-[0.24em] text-[#E6B8C0] uppercase">
          <EditableSlot
            bindingPath={`couple.${firstRole}.surname`}
            sectionId="weddingDetails"
            label={`${firstRole === "bride" ? "Bride" : "Groom"} Family Surname`}
            currentValue={firstSide.surname}
          >
            <span>{firstSide.surname}</span>
          </EditableSlot>
          {" FAMILY WEDDING INVITATION"}
        </p>
        <p className="hero-meta-item mt-1 font-serif-editorial italic text-base sm:text-xl text-[#FBF5F2]/90">
          <EditableSlot
            bindingPath="weddingDetails.blessingMessage"
            sectionId="weddingDetails"
            label="Wedding Blessing Message"
            fieldKind="long-text"
            currentValue={invitation.blessingMessage}
          >
            <span>{invitation.blessingMessage}</span>
          </EditableSlot>
        </p>
      </div>

      {/* CENTRAL ASYMMETRIC FLORAL ARCH + SOFT IVORY CIRCLE + INVERTED NAMES + COUPLE CUTOUT */}
      <div className="relative flex-1 flex flex-col items-center justify-center my-1 md:my-0">
        {/* Outer left & right static decorative floral arch installations */}
        <div
          ref={archLeftRef}
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 sm:-left-6 md:left-[3%] top-[14%] md:top-[12%] z-[6]"
        >
          <img
            src="/templates/blush-bliss/floral/arch-left-sm.webp"
            srcSet="/templates/blush-bliss/floral/arch-left-sm.webp 260w, /templates/blush-bliss/floral/arch-left.webp 460w"
            sizes="(max-width: 639px) 180px, (max-width: 767px) 250px, 340px"
            width={460}
            height={628}
            loading="eager"
            decoding="async"
            alt=""
            className="w-[180px] sm:w-[250px] md:w-[340px] h-auto object-contain"
          />
        </div>
        <div
          ref={archRightRef}
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 sm:-right-6 md:right-[3%] top-[12%] md:top-[10%] z-[6]"
        >
          <img
            src="/templates/blush-bliss/floral/arch-right-sm.webp"
            srcSet="/templates/blush-bliss/floral/arch-right-sm.webp 260w, /templates/blush-bliss/floral/arch-right.webp 460w"
            sizes="(max-width: 639px) 180px, (max-width: 767px) 250px, 340px"
            width={460}
            height={628}
            loading="eager"
            decoding="async"
            alt=""
            className="w-[180px] sm:w-[250px] md:w-[340px] h-auto object-contain"
          />
        </div>

        {/* Hero Display Names Strip on Desktop (only appears here on Hero) */}
        <div className="hidden md:flex relative z-30 w-full max-w-[1160px] justify-between px-10 mb-1 font-mono-tech text-[11px] tracking-[0.22em] text-[#E2CEB8] uppercase">
          <EditableSlot
            bindingPath={`couple.${firstRole}.name`}
            sectionId="weddingDetails"
            label={`${firstRole === "bride" ? "Bride" : "Groom"} Hero Display Name`}
            currentValue={firstSide.name}
          >
            <span className="hero-meta-item">{firstSide.name}</span>
          </EditableSlot>
          <EditableSlot
            bindingPath={`couple.${secondRole}.name`}
            sectionId="weddingDetails"
            label={`${secondRole === "bride" ? "Bride" : "Groom"} Hero Display Name`}
            currentValue={secondSide.name}
          >
            <span className="hero-meta-item">{secondSide.name}</span>
          </EditableSlot>
        </div>

        {/* Shared coordinate stage for Lower Compact Circle, Ivory Typography & Couple Cutout */}
        <div className="hero-stage-circle-vars relative w-full flex flex-col items-center justify-center">
          {/* Layer 2A (z-[12]): Crisp pure-white circle behind couple cutout — fades before cutout bottom feather */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] rounded-full [mask-image:linear-gradient(to_bottom,black_52%,transparent_76%)]"
            style={{
              top: "var(--bb-circle-cy)",
              width: "calc(var(--bb-circle-r) * 2)",
              height: "calc(var(--bb-circle-r) * 2)",
              background:
                "radial-gradient(circle, #FFFFFF 0%, #FFFFFF 84%, rgba(255, 255, 255, 0.96) 96%, transparent 100%)",
              boxShadow: "0 0 60px 14px rgba(255, 255, 255, 0.24)",
            }}
          />

          {/* Layer 2B (z-[14]): Single Light Ivory Display Typography with subtle dark hairline outline */}
          <div
            ref={wordBackRef}
            className={`relative z-[14] w-full px-2 sm:px-4 md:px-8 flex flex-col items-center ${
              isEditorPreview ? "pointer-events-auto" : "select-none pointer-events-none"
            }`}
          >
            {renderCoupleWordmark()}
          </div>

          {/* Layer 3 (z-[20]): Prominent Foreground Couple Cutout */}
          <div
            ref={cutoutRef}
            className={`${
              isEditorPreview ? "pointer-events-auto" : "pointer-events-none"
            } relative z-[20] -mt-[12vw] sm:-mt-[10vw] md:-mt-[6.2vw] w-[84vw] max-w-[345px] sm:max-w-[385px] md:max-w-[450px] flex justify-center [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)]`}
          >
            <div
              className="w-full transition-[transform,opacity] duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: entranceRevealed
                  ? "translate3d(0, 0%, 0) scale(1)"
                  : "translate3d(0, 16%, 0) scale(0.95)",
                opacity: entranceRevealed ? 1 : 0,
                transitionDelay: entranceRevealed ? "0.22s" : "0s",
              }}
            >
              <EditableSlot
                bindingPath="hero.coupleCutout"
                sectionId="hero"
                label="Hero Couple Cutout"
                fieldKind="image"
                currentValue={hero.coupleCutout}
                as="div"
                className="w-full"
              >
                <img
                  src={hero.coupleCutout}
                  srcSet={
                    hero.coupleCutout === "/templates/blush-bliss/cutouts/hero-couple.webp"
                      ? "/templates/blush-bliss/cutouts/hero-couple-sm.webp 560w, /templates/blush-bliss/cutouts/hero-couple.webp 807w"
                      : undefined
                  }
                  sizes="(max-width: 639px) 84vw, 450px"
                  alt={`${firstSide.name} and ${secondSide.name}`}
                  width={807}
                  height={731}
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className="w-full h-auto object-contain"
                />
              </EditableSlot>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Bottom Essential Wedding Details Strip */}
      <div className="relative z-30 mx-auto w-full max-w-6xl px-4 sm:px-6 md:px-10 pt-2">
        <div className="hero-meta-item flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E6B8C0]/25 bg-[#2D1D24]/92 px-4 py-3 sm:px-6 sm:py-3.5 shadow-xl">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#FBF5F2]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="h-3.5 w-3.5 text-[#E6B8C0]" />
              <EditableSlot
                bindingPath="weddingDetails.weddingDate"
                sectionId="weddingDetails"
                label="Wedding Date"
                fieldKind="date"
                currentValue={invitation.weddingDateRaw}
              >
                <span>{invitation.dateDisplay}</span>
              </EditableSlot>
            </span>
            {invitation.muhurthamTimeDisplay && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-3.5 w-3.5 text-[#E6B8C0]" />
                <span>
                  <EditableSlot
                    bindingPath="weddingDetails.muhurthamLabel"
                    sectionId="weddingDetails"
                    label="Muhurtham Label"
                    currentValue={invitation.muhurthamLabel}
                  >
                    <span>{invitation.muhurthamLabel}</span>
                  </EditableSlot>
                  {": "}
                  <EditableSlot
                    bindingPath="weddingDetails.muhurthamTime"
                    sectionId="weddingDetails"
                    label="Muhurtham Time"
                    fieldKind="time"
                    currentValue={invitation.muhurthamTimeRaw}
                  >
                    <span>{invitation.muhurthamTimeDisplay}</span>
                  </EditableSlot>
                </span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-[#E2CEB8]">
              <MapPin className="h-3.5 w-3.5 text-[#E6B8C0]" />
              <EditableSlot
                bindingPath="venue.city"
                sectionId="venue"
                label="Venue City"
                currentValue={data.venue.city}
              >
                <span>{invitation.cityState}</span>
              </EditableSlot>
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="md:hidden font-mono-tech text-[10px] tracking-[0.14em] text-[#E6B8C0] uppercase">
              {firstSide.firstName} &amp; {secondSide.firstName}
            </span>
            {rsvp.enabled && (
              <EditableSlot
                bindingPath="hero.rsvpButtonLabel"
                sectionId="hero"
                label="Hero RSVP Button Label"
                currentValue={hero.rsvpButtonLabel}
              >
                <MagnetButton
                  onClick={isEditorPreview ? undefined : onOpenRsvp}
                  ariaLabel="Confirm attendance RSVP"
                >
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#B86B77] px-4 py-2 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.18em] text-[#FBF5F2] uppercase hover:bg-[#8F4A56] transition-colors">
                    <span>{hero.rsvpButtonLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </span>
                </MagnetButton>
              </EditableSlot>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
