"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, ArrowDown } from "lucide-react";
import { OdometerNumber } from "../motion/OdometerNumber";
import { useBlushBliss } from "../context";
import { getCountdownBreakdown } from "../dateUtils";
import { EditableSlot } from "../EditableSlot";

/**
 * Section 2: Quick Wedding Details.
 * Compact, immediately scannable invitation summary driven by the single authoritative weddingDetails & venue.
 */
export function QuickDetailsSection() {
  const { data } = useBlushBliss();
  const { invitation, celebrationsSection, venue } = data;
  const [countdown, setCountdown] = useState(() =>
    getCountdownBreakdown(invitation.targetIso)
  );

  useEffect(() => {
    setCountdown(getCountdownBreakdown(invitation.targetIso));
    const id = window.setInterval(
      () => setCountdown(getCountdownBreakdown(invitation.targetIso)),
      30000
    );
    return () => window.clearInterval(id);
  }, [invitation.targetIso]);

  return (
    <section
      id="details"
      data-section-id="details"
      aria-label="Quick wedding details"
      className="relative bg-[#F3E4E1] text-[#24171D] py-8 sm:py-10 border-b border-[#B86B77]/20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Core Scannable Facts: Date, Muhurtham, Main Venue & City */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2D1D24] text-[#E6B8C0]">
                <Calendar className="h-4 w-4" />
              </span>
              <div>
                <span className="block font-mono-tech text-[9px] tracking-[0.2em] text-[#8F4A56] uppercase">
                  Wedding Date
                </span>
                <p className="mt-0.5 font-display text-2xl sm:text-3xl leading-none text-[#24171D]">
                  <EditableSlot
                    bindingPath="weddingDetails.weddingDate"
                    sectionId="weddingDetails"
                    label="Wedding Date"
                    fieldKind="date"
                    currentValue={invitation.weddingDateRaw}
                  >
                    <span>{invitation.dateDisplay}</span>
                  </EditableSlot>
                </p>
                <span className="font-mono-tech text-[10px] text-[#24171D]/65">
                  {celebrationsSection.events.length} Celebrations
                </span>
              </div>
            </div>

            {invitation.muhurthamTimeDisplay && (
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B86B77] text-[#FBF5F2]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <span className="block font-mono-tech text-[9px] tracking-[0.2em] text-[#8F4A56] uppercase">
                    <EditableSlot
                      bindingPath="weddingDetails.muhurthamLabel"
                      sectionId="weddingDetails"
                      label="Muhurtham Label"
                      currentValue={invitation.muhurthamLabel}
                    >
                      <span>{invitation.muhurthamLabel}</span>
                    </EditableSlot>
                  </span>
                  <p className="mt-0.5 font-display text-2xl sm:text-3xl leading-none text-[#24171D]">
                    <EditableSlot
                      bindingPath="weddingDetails.muhurthamTime"
                      sectionId="weddingDetails"
                      label="Muhurtham Time"
                      fieldKind="time"
                      currentValue={invitation.muhurthamTimeRaw}
                    >
                      <span>{invitation.muhurthamTimeDisplay}</span>
                    </EditableSlot>
                  </p>
                  <span className="font-mono-tech text-[10px] text-[#24171D]/65">
                    Ceremony Time
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5E7460] text-[#FBF5F2]">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <span className="block font-mono-tech text-[9px] tracking-[0.2em] text-[#8F4A56] uppercase">
                  Venue &amp; City
                </span>
                <p className="mt-0.5 font-display text-2xl sm:text-3xl leading-none text-[#24171D]">
                  <EditableSlot
                    bindingPath="venue.name"
                    sectionId="venue"
                    label="Venue Name"
                    currentValue={venue.name}
                  >
                    <span>{invitation.mainVenue}</span>
                  </EditableSlot>
                </p>
                <a
                  href="#venue"
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#8F4A56] underline underline-offset-2 hover:text-[#24171D]"
                >
                  {invitation.cityState} · Map
                </a>
              </div>
            </div>
          </div>

          {/* Compact Live Countdown + Events Jump */}
          <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 md:border-l border-[#B86B77]/25 pt-4 md:pt-0 md:pl-6">
            <div className="flex items-center gap-3 text-center" aria-label="Wedding countdown">
              <div>
                <OdometerNumber
                  value={countdown.days}
                  padLength={2}
                  className="font-display text-2xl sm:text-3xl leading-none text-[#24171D]"
                />
                <span className="block font-mono-tech text-[8px] tracking-[0.18em] text-[#8F4A56]">DAYS</span>
              </div>
              <span className="font-display text-xl text-[#B86B77]">:</span>
              <div>
                <OdometerNumber
                  value={countdown.hours}
                  padLength={2}
                  className="font-display text-2xl sm:text-3xl leading-none text-[#24171D]"
                />
                <span className="block font-mono-tech text-[8px] tracking-[0.18em] text-[#8F4A56]">HRS</span>
              </div>
              <span className="font-display text-xl text-[#B86B77]">:</span>
              <div>
                <OdometerNumber
                  value={countdown.mins}
                  padLength={2}
                  className="font-display text-2xl sm:text-3xl leading-none text-[#24171D]"
                />
                <span className="block font-mono-tech text-[8px] tracking-[0.18em] text-[#8F4A56]">MIN</span>
              </div>
            </div>

            <a
              href="#celebrations"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2D1D24] px-3.5 py-2 font-mono-tech text-[10px] tracking-[0.15em] text-[#FBF5F2] uppercase hover:bg-[#B86B77] transition-colors whitespace-nowrap"
            >
              <span>Schedule</span>
              <ArrowDown className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
