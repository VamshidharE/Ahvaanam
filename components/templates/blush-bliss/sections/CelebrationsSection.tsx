"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Clock, MapPin, ExternalLink } from "lucide-react";
import { SplitRevealText } from "../motion/SplitRevealText";
import ScrollStack, { ScrollStackItem } from "../motion/ScrollStack";
import { useBlushBliss } from "../context";
import { EditableSlot } from "../EditableSlot";
import type { CeremonyFloraKey } from "../types";
import { emitAnalyticsInteraction } from "@/lib/analytics/useInvitationTracker";

const FLORA_STYLE: Record<
  CeremonyFloraKey,
  {
    bloomSrc: string;
    bgClass: string;
    textClass: string;
    mutedClass: string;
    accentBadgeClass: string;
    mapButtonClass: string;
  }
> = {
  haldi: {
    bloomSrc: "/templates/blush-bliss/floral/marigold-bloom.webp",
    bgClass: "!bg-[#433022] border border-[#D99B26]/45",
    textClass: "text-[#FBF5F2]",
    mutedClass: "text-[#F4D99B]",
    accentBadgeClass: "bg-[#D99B26] text-[#24171D]",
    mapButtonClass:
      "border-[#D99B26] bg-[#D99B26] text-[#24171D] hover:bg-[#F4D99B] hover:border-[#F4D99B]",
  },
  mehendi: {
    bloomSrc: "/templates/blush-bliss/floral/sage-bloom.webp",
    bgClass: "!bg-[#2F3B33] border border-[#5E7460]/50",
    textClass: "text-[#FBF5F2]",
    mutedClass: "text-[#CFE0D0]",
    accentBadgeClass: "bg-[#5E7460] text-[#FBF5F2]",
    mapButtonClass:
      "border-[#8FAD91]/70 bg-[#5E7460] text-[#FBF5F2] hover:bg-[#6E8770] hover:border-[#A7C4A9]",
  },
  wedding: {
    bloomSrc: "/templates/blush-bliss/floral/ivory-blush-bloom.webp",
    bgClass: "!bg-[#452831] border border-[#E6B8C0]/45",
    textClass: "text-[#FBF5F2]",
    mutedClass: "text-[#E6B8C0]",
    accentBadgeClass: "bg-[#E6B8C0] text-[#2D1D24]",
    mapButtonClass:
      "border-[#E6B8C0] bg-[#E6B8C0] text-[#2D1D24] hover:bg-[#F5D6DC] hover:border-[#F5D6DC]",
  },
  reception: {
    bloomSrc: "/templates/blush-bliss/floral/burgundy-bloom.webp",
    bgClass: "!bg-[#461F2C] border border-[#B86B77]/50",
    textClass: "text-[#FBF5F2]",
    mutedClass: "text-[#E6B8C0]",
    accentBadgeClass: "bg-[#6B2737] text-[#FBF5F2] border border-[#E6B8C0]/35",
    mapButtonClass:
      "border-[#E6B8C0]/55 bg-[#B86B77] text-[#FBF5F2] hover:bg-[#C97B87] hover:border-[#E6B8C0]",
  },
};

function EventCardBody({
  ev,
  index,
  realIndex,
  weddingDateRaw,
  muhurthamTimeRaw,
}: {
  ev: {
    id: string;
    name: string;
    date: string;
    startTime: string;
    resolvedDateDisplay: string;
    resolvedTimeDisplay: string;
    venue: string;
    location: string;
    shortDescription?: string;
    imageSrc: string;
    imageAlt?: string;
    mapsUrl: string;
    showMap?: boolean;
    floraKey: CeremonyFloraKey;
    isMainWeddingSynced?: boolean;
    isMainVenueSynced?: boolean;
  };
  index: number;
  realIndex: number;
  weddingDateRaw: string;
  muhurthamTimeRaw: string;
}) {
  const style = FLORA_STYLE[ev.floraKey] ?? FLORA_STYLE.wedding;
  const reverseDesktop = index % 2 === 1;
  const dateBinding = ev.isMainWeddingSynced
    ? "weddingDetails.weddingDate"
    : `events.${realIndex}.date`;
  const timeBinding = ev.isMainWeddingSynced
    ? "weddingDetails.muhurthamTime"
    : `events.${realIndex}.startTime`;
  const venueBinding = ev.isMainVenueSynced
    ? "venue.name"
    : `events.${realIndex}.venue`;
  const locationBinding = ev.isMainVenueSynced
    ? "venue.city"
    : `events.${realIndex}.location`;

  return (
    <div className="relative p-4 sm:p-6 md:p-7">
      <img
        src={style.bloomSrc}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        width={280}
        height={280}
        className="ceremony-bloom pointer-events-none absolute -right-5 -bottom-5 w-24 h-24 sm:w-32 sm:h-32 object-contain opacity-65"
      />

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 md:gap-7 items-center">
        <div
          className={`md:col-span-5 ${reverseDesktop ? "md:order-2" : "md:order-1"}`}
        >
          <EditableSlot
            bindingPath={`events.${realIndex}.imageSrc`}
            sectionId="celebrations"
            label={`${ev.name} Photo`}
            fieldKind="image"
            currentValue={ev.imageSrc}
            as="div"
          >
            <div className="overflow-hidden rounded-2xl aspect-[16/9] sm:aspect-[4/3] bg-[#2D1D24] shadow-lg">
              <img
                src={ev.imageSrc}
                alt={ev.imageAlt || ev.name}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                width={800}
                height={600}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </EditableSlot>
        </div>

        <div
          className={`md:col-span-7 flex flex-col justify-between gap-3 ${
            reverseDesktop ? "md:order-1" : "md:order-2"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <EditableSlot
                bindingPath={dateBinding}
                sectionId={ev.isMainWeddingSynced ? "weddingDetails" : "celebrations"}
                label={`${ev.name} Date`}
                fieldKind="date"
                currentValue={ev.isMainWeddingSynced ? weddingDateRaw : ev.date}
              >
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[10px] tracking-[0.14em] uppercase ${style.accentBadgeClass}`}
                >
                  <Calendar className="h-3 w-3" />
                  <span>{ev.resolvedDateDisplay}</span>
                </span>
              </EditableSlot>
              <EditableSlot
                bindingPath={timeBinding}
                sectionId={ev.isMainWeddingSynced ? "weddingDetails" : "celebrations"}
                label={`${ev.name} Time`}
                fieldKind="time"
                currentValue={ev.isMainWeddingSynced ? muhurthamTimeRaw : ev.startTime}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBF5F2]/25 px-3 py-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#FBF5F2] uppercase">
                  <Clock className="h-3 w-3 text-[#E6B8C0]" />
                  <span>{ev.resolvedTimeDisplay}</span>
                </span>
              </EditableSlot>
            </div>

            <h3 className={`mt-2.5 sm:mt-3 font-display text-3xl sm:text-5xl leading-[0.92] ${style.textClass}`}>
              <EditableSlot
                bindingPath={`events.${realIndex}.name`}
                sectionId="celebrations"
                label="Event Name"
                currentValue={ev.name}
              >
                <span>{ev.name}</span>
              </EditableSlot>
            </h3>

            {ev.shortDescription && (
              <p className="mt-2 max-w-xl text-xs sm:text-sm text-[#E2CEB8]/95 leading-relaxed">
                <EditableSlot
                  bindingPath={`events.${realIndex}.shortDescription`}
                  sectionId="celebrations"
                  label={`${ev.name} Description`}
                  fieldKind="long-text"
                  currentValue={ev.shortDescription}
                >
                  <span>{ev.shortDescription}</span>
                </EditableSlot>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#FBF5F2]/15">
            <div className={`flex items-center gap-2 text-xs sm:text-sm ${style.mutedClass}`}>
              <MapPin className="h-4 w-4 shrink-0" />
              <span>
                <EditableSlot
                  bindingPath={venueBinding}
                  sectionId={ev.isMainVenueSynced ? "venue" : "celebrations"}
                  label={`${ev.name} Venue`}
                  currentValue={ev.venue}
                >
                  <strong className="text-[#FBF5F2] font-medium">{ev.venue}</strong>
                </EditableSlot>
                {" · "}
                <EditableSlot
                  bindingPath={locationBinding}
                  sectionId={ev.isMainVenueSynced ? "venue" : "celebrations"}
                  label={`${ev.name} Location`}
                  currentValue={ev.location}
                >
                  <span>{ev.location}</span>
                </EditableSlot>
              </span>
            </div>

            {ev.showMap !== false && ev.mapsUrl && (
              <a
                href={ev.mapsUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  emitAnalyticsInteraction("map_click", "events", { event: ev.name });
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] uppercase transition-colors shadow-sm ${style.mapButtonClass}`}
              >
                <span>Map</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Section 4: Image-Led Wedding Celebrations powered by ScrollStack.
 */
export function CelebrationsSection({
  allRawEvents,
}: {
  allRawEvents?: any[];
}) {
  const { data } = useBlushBliss();
  const sectionRef = useRef<HTMLElement>(null);
  const { heading, eyebrow, events } = data.celebrationsSection;
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="celebrations"
      data-section-id="celebrations"
      className="relative overflow-x-clip bg-gradient-to-b from-[#2D1D24] to-[#462E38] text-[#FBF5F2] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6B8C0]/20">
          <div>
            <EditableSlot
              bindingPath="celebrationsSection.eyebrow"
              sectionId="celebrations"
              label="Events Eyebrow"
              currentValue={eyebrow}
            >
              <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#E6B8C0] uppercase">
                {eyebrow}
              </span>
            </EditableSlot>
            <div className="mt-1">
              <EditableSlot
                bindingPath="celebrationsSection.heading"
                sectionId="celebrations"
                label="Events Section Heading"
                currentValue={heading}
              >
                <SplitRevealText
                  text={heading}
                  triggerOnScroll
                  mode="words"
                  className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.88] text-[#FBF5F2]"
                />
              </EditableSlot>
            </div>
          </div>
          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#E2CEB8] uppercase">
            {events.length} {events.length === 1 ? "CEREMONY" : "CELEBRATIONS"} · {data.invitation.dateRange}
          </span>
        </div>

        <ScrollStack
          className="celebrations-scroll-stack mt-8"
          useWindowScroll
          stackPosition="12%"
          itemStackDistance={22}
          itemDistance={90}
          itemScale={prefersReducedMotion ? 0 : 0.035}
          baseScale={prefersReducedMotion ? 1 : 0.88}
          dimAmount={prefersReducedMotion ? 0 : 0.16}
          blurAmount={0}
          tiltAmount={0}
          rotationAmount={0}
          holdDistance={160}
          smoothScroll={false}
          snap={false}
        >
          {events.map((ev, idx) => {
            const style = FLORA_STYLE[ev.floraKey] ?? FLORA_STYLE.wedding;
            const realIndex = Array.isArray(allRawEvents)
              ? Math.max(
                  0,
                  allRawEvents.findIndex((raw) => raw?.id === ev.id)
                )
              : idx;
            return (
              <ScrollStackItem
                key={ev.id}
                itemClassName={`overflow-hidden ${style.bgClass}`}
              >
                <EventCardBody
                  ev={ev}
                  index={idx}
                  realIndex={realIndex}
                  weddingDateRaw={data.invitation.weddingDateRaw}
                  muhurthamTimeRaw={data.invitation.muhurthamTimeRaw}
                />
              </ScrollStackItem>
            );
          })}
        </ScrollStack>
      </div>
    </section>
  );
}
