"use client";

import { useEffect, useRef, useState } from "react";
import { SplitRevealText } from "../motion/SplitRevealText";
import { BotanicalOutline } from "../motion/BotanicalOutline";
import { useBlushBliss } from "../context";
import { EditableSlot } from "../EditableSlot";
import type { BlushBlissFamilySideConfig } from "../types";

interface FamilyBlockProps {
  side: BlushBlissFamilySideConfig;
  sideKey: "bride" | "groom";
  roleLabel: string;
  accentHex: string;
  align?: "left" | "right";
}

function FamilyComposition({
  side,
  sideKey,
  roleLabel,
  accentHex,
  align = "left",
}: FamilyBlockProps) {
  const { isEditorPreview } = useBlushBliss();
  const blockRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [revealed, setRevealed] = useState(isEditorPreview);

  useEffect(() => {
    setImgFailed(false);
  }, [side.familyPhoto]);

  // Delayed compositor reveal triggered once the family photo itself scrolls comfortably into view
  useEffect(() => {
    if (isEditorPreview || revealed) return;
    const el = blockRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }

    let timer: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          timer = window.setTimeout(() => setRevealed(true), 60);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -18% 0px" }
    );
    io.observe(el);
    return () => {
      if (timer) window.clearTimeout(timer);
      io.disconnect();
    };
  }, [isEditorPreview, revealed]);

  const parentsLine = [side.fatherName, side.motherName].filter(Boolean).join(" & ");
  const showPhoto = Boolean(side.familyPhoto) && !imgFailed;
  const aspectClass = side.familyPhotoAspect === "3/2" ? "aspect-[3/2]" : "aspect-[4/3]";
  const sideLabel = sideKey === "bride" ? "Bride" : "Groom";

  return (
    <div
      ref={blockRef}
      className={`family-block relative flex flex-col justify-start py-4 sm:py-6 ${
        align === "right"
          ? "md:pl-10 md:text-right md:items-end"
          : "md:pr-10 text-left items-start"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2 font-serif-editorial italic text-[130px] sm:text-[165px] leading-none opacity-[0.075] select-none ${
          align === "right" ? "right-1 sm:right-2" : "left-1 sm:left-2"
        }`}
        style={{ color: accentHex }}
      >
        {side.surname.charAt(0)}
      </span>

      {/* 1. Wider Borderless Landscape Family Photograph — smooth GPU-composited reveal-up */}
      {showPhoto && (
        <div
          className="family-photo-reveal relative z-10 mb-4 w-full max-w-[490px] rounded-xl shadow-[0_18px_36px_-22px_rgba(45,29,36,0.34)]"
        >
          <EditableSlot
            bindingPath={`couple.${sideKey}.familyPhoto`}
            sectionId="families"
            label={`${sideLabel}'s Family Photo`}
            fieldKind="image"
            currentValue={side.familyPhoto || ""}
            as="div"
          >
            <div
              className={`family-photo-inner relative w-full ${aspectClass} overflow-hidden rounded-xl transition-[clip-path,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]`}
              style={{
                clipPath: revealed ? "inset(0% 0% 0% 0%)" : "inset(88% 0% 0% 0%)",
                opacity: revealed ? 1 : 0.15,
                transform: "translateZ(0)",
                willChange: revealed ? "auto" : "clip-path, opacity",
              }}
            >
              <img
                src={side.familyPhoto}
                srcSet={side.familyPhotoSrcSet}
                sizes="(max-width: 767px) 92vw, 490px"
                alt={side.familyPhotoAlt || side.familyTitle}
                loading="eager"
                decoding="async"
                fetchPriority="low"
                width={640}
                height={480}
                onError={() => setImgFailed(true)}
                style={{ objectPosition: side.familyPhotoPosition || "50% 32%" }}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#FBF5F2]/35 to-transparent"
              />
            </div>
          </EditableSlot>
        </div>
      )}

      {/* 2–5. Family Label, Person Full Name, Parents/Relationship, Family Location */}
      <div className="family-meta relative z-10 max-w-md">
        <span
          className="family-meta-item inline-block font-mono-tech text-[10px] tracking-[0.22em] uppercase"
          style={{ color: accentHex }}
        >
          {roleLabel} ·{" "}
          <EditableSlot
            bindingPath={`couple.${sideKey}.familyTitle`}
            sectionId="families"
            label={`${sideLabel}'s Family Title`}
            currentValue={side.familyTitle}
          >
            <span>{side.familyTitle}</span>
          </EditableSlot>
        </span>

        <h3 className="family-meta-item mt-1 font-display text-4xl sm:text-5xl leading-[0.9] text-[#24171D]">
          <EditableSlot
            bindingPath={`couple.${sideKey}.firstName`}
            sectionId="families"
            label={`${sideLabel} Full Name`}
            currentValue={side.firstName}
          >
            <span>{side.firstName}</span>
          </EditableSlot>
        </h3>

        {parentsLine && (
          <p className="family-meta-item mt-2.5 font-serif-editorial italic text-xl sm:text-2xl text-[#24171D]/90 leading-snug">
            <EditableSlot
              bindingPath={`couple.${sideKey}.relationshipPrefix`}
              sectionId="families"
              label={`${sideLabel} Relationship Prefix`}
              currentValue={side.relationshipPrefix}
            >
              <span>{side.relationshipPrefix}</span>
            </EditableSlot>{" "}
            {side.fatherName && (
              <EditableSlot
                bindingPath={`couple.${sideKey}.fatherName`}
                sectionId="families"
                label={`${sideLabel}'s Father Name`}
                currentValue={side.fatherName}
              >
                <span>{side.fatherName}</span>
              </EditableSlot>
            )}
            {side.fatherName && side.motherName ? " & " : ""}
            {side.motherName && (
              <EditableSlot
                bindingPath={`couple.${sideKey}.motherName`}
                sectionId="families"
                label={`${sideLabel}'s Mother Name`}
                currentValue={side.motherName}
              >
                <span>{side.motherName}</span>
              </EditableSlot>
            )}
          </p>
        )}

        {side.grandparentsNames && (
          <p className="family-meta-item mt-1.5 text-sm text-[#24171D]/75">
            Grandparents:{" "}
            <EditableSlot
              bindingPath={`couple.${sideKey}.grandparentsNames`}
              sectionId="families"
              label={`${sideLabel}'s Grandparents`}
              currentValue={side.grandparentsNames}
            >
              <span>{side.grandparentsNames}</span>
            </EditableSlot>
          </p>
        )}

        {side.additionalMembers && side.additionalMembers.length > 0 && (
          <div className="family-meta-item mt-2 space-y-1 text-sm text-[#24171D]/80">
            {side.additionalMembers.map((m, idx) => (
              <p key={`${m.label}-${idx}`}>
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#8F4A56]">
                  {m.label}:{" "}
                </span>
                <EditableSlot
                  bindingPath={`couple.${sideKey}.additionalMembers.${idx}.value`}
                  sectionId="families"
                  label={`${sideLabel} ${m.label || "Member"}`}
                  currentValue={m.value}
                >
                  <span>{m.value}</span>
                </EditableSlot>
              </p>
            ))}
          </div>
        )}

        {side.familyLocation && (
          <p className="family-meta-item mt-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#24171D]/60 uppercase">
            <EditableSlot
              bindingPath={`couple.${sideKey}.familyLocation`}
              sectionId="families"
              label={`${sideLabel}'s Family Location`}
              currentValue={side.familyLocation}
            >
              <span>{side.familyLocation}</span>
            </EditableSlot>
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Section 3: Our Families — Expressive Combined Family Introduction.
 */
export function OurFamiliesSection() {
  const { data } = useBlushBliss();
  const sectionRef = useRef<HTMLElement>(null);
  const { families } = data;
  const firstKey = families.primarySide === "groom" ? "groom" : "bride";
  const secondKey = families.primarySide === "groom" ? "bride" : "groom";

  return (
    <section
      ref={sectionRef}
      id="families"
      data-section-id="families"
      className="relative overflow-hidden bg-[#FBF5F2] text-[#24171D] py-10 sm:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(243,228,225,0.92),rgba(251,245,242,0)_74%)]"
      />
      <BotanicalOutline
        variant="stem"
        strokeColor="#B86B77"
        className="pointer-events-none absolute -left-8 top-4 w-28 sm:w-40 opacity-45"
      />
      <BotanicalOutline
        variant="stem"
        strokeColor="#5E7460"
        className="pointer-events-none absolute -right-8 bottom-4 w-28 sm:w-40 opacity-40 scale-x-[-1]"
      />
      <BotanicalOutline
        variant="bloom"
        strokeColor="#B86B77"
        className="pointer-events-none hidden md:block absolute left-1/2 -translate-x-1/2 top-28 w-52 opacity-20"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <EditableSlot
            bindingPath="families.eyebrow"
            sectionId="families"
            label="Families Eyebrow"
            currentValue={families.eyebrow}
          >
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#8F4A56] uppercase">
              {families.eyebrow}
            </span>
          </EditableSlot>
          <div className="mt-1 flex justify-center">
            <EditableSlot
              bindingPath="families.sectionHeading"
              sectionId="families"
              label="Families Section Heading"
              currentValue={families.sectionHeading}
            >
              <SplitRevealText
                text={families.sectionHeading}
                triggerOnScroll
                mode="words"
                className="font-display text-4xl sm:text-6xl leading-[0.9] text-[#24171D] justify-center"
              />
            </EditableSlot>
          </div>
          <p className="mt-1.5 font-serif-editorial italic text-lg sm:text-xl text-[#24171D]/80">
            <EditableSlot
              bindingPath="families.connectingLine"
              sectionId="families"
              label="Families Connecting Line"
              fieldKind="long-text"
              currentValue={families.connectingLine}
            >
              <span>{families.connectingLine}</span>
            </EditableSlot>
          </p>
        </div>

        <div className="mt-3 mb-2 flex justify-center">
          <BotanicalOutline
            variant="garland"
            strokeColor="#B86B77"
            className="w-52 sm:w-64 opacity-70"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-0 md:divide-x md:divide-[#B86B77]/18">
          <FamilyComposition
            side={families.firstSide}
            sideKey={firstKey}
            roleLabel={families.firstRoleLabel}
            accentHex="#B86B77"
            align="left"
          />
          <FamilyComposition
            side={families.secondSide}
            sideKey={secondKey}
            roleLabel={families.secondRoleLabel}
            accentHex="#5E7460"
            align="right"
          />
        </div>
      </div>
    </section>
  );
}
