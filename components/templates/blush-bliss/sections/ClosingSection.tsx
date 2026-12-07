"use client";

import { ArrowUpRight, Calendar, Clock, Film } from "lucide-react";
import { MagnetButton } from "../motion/MagnetButton";
import { VideoCarouselBackdrop } from "../motion/VideoCarouselBackdrop";
import { useBlushBliss } from "../context";
import { EditableSlot } from "../EditableSlot";

interface ClosingSectionProps {
  onOpenRsvp: () => void;
  hasRsvped?: boolean;
}

/**
 * Section 7: Compact Closing Section with Continuous Ambient Video Backdrop & RSVP.
 * Restored verbatim from the original Blush & Bliss design:
 * split asymmetric composition with invitation copy on the left, couple cutout on the right,
 * over the warm-ivory right-to-left video marquee backdrop.
 */
export function ClosingSection({
  onOpenRsvp,
  hasRsvped = false,
}: ClosingSectionProps) {
  const { data, isEditorPreview } = useBlushBliss();
  const { invitation, families, closing } = data;
  const { firstSide, secondSide, primarySide } = families;
  const firstRole = primarySide === "groom" ? "groom" : "bride";
  const secondRole = primarySide === "groom" ? "bride" : "groom";

  return (
    <section
      id="closing"
      data-section-id="closing"
      className="relative overflow-hidden bg-[#FBF5F2] text-[#24171D] pt-12 sm:pt-16 pb-12 sm:pb-16"
    >
      <VideoCarouselBackdrop clips={closing.carouselClips} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        {isEditorPreview && (
          <div className="flex justify-end mb-2">
            <EditableSlot
              bindingPath="closing.carouselClips.0.videoSrc"
              sectionId="music"
              label="Closing Backdrop Video"
              fieldKind="video"
              currentValue={closing.carouselClips[0]?.videoSrc || ""}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B86B77]/35 bg-[#FBF5F2]/90 px-3 py-1 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#2D1D24] shadow-sm cursor-pointer">
                <Film className="h-3 w-3 text-[#B86B77]" />
                <span>Edit Backdrop Videos</span>
              </span>
            </EditableSlot>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 items-end gap-6">
          <div className="md:col-span-8 lg:col-span-9">
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#8F4A56] uppercase">
              <EditableSlot
                bindingPath="closing.heading"
                sectionId="closing"
                label="Closing Heading"
                fieldKind="short-text"
                currentValue={closing.heading}
              >
                <span>{closing.heading}</span>
              </EditableSlot>
              {" · "}
              <EditableSlot
                bindingPath="venue.city"
                sectionId="venue"
                label="City"
                fieldKind="short-text"
                currentValue={data.venue.city}
              >
                <span>{invitation.cityState}</span>
              </EditableSlot>
            </span>

            <h2 className="mt-1 font-display text-6xl sm:text-7xl md:text-8xl leading-[0.86] text-[#24171D] drop-shadow-[0_1px_12px_rgba(251,245,242,0.75)]">
              <EditableSlot
                bindingPath={`couple.${firstRole}.firstName`}
                sectionId="weddingDetails"
                label={`${firstRole === "bride" ? "Bride" : "Groom"} Display Name`}
                fieldKind="short-text"
                currentValue={firstSide.firstName}
              >
                <span>{firstSide.firstName}</span>
              </EditableSlot>{" "}
              &amp;{" "}
              <EditableSlot
                bindingPath={`couple.${secondRole}.firstName`}
                sectionId="weddingDetails"
                label={`${secondRole === "bride" ? "Bride" : "Groom"} Display Name`}
                fieldKind="short-text"
                currentValue={secondSide.firstName}
              >
                <span>{secondSide.firstName}</span>
              </EditableSlot>
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#24171D]/90">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="h-4 w-4 text-[#B86B77]" />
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
                  <Clock className="h-4 w-4 text-[#B86B77]" />
                  <span>
                    <EditableSlot
                      bindingPath="weddingDetails.muhurthamLabel"
                      sectionId="weddingDetails"
                      label="Muhurtham Label"
                      fieldKind="short-text"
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
            </div>

            <p className="mt-4 max-w-xl font-serif-editorial italic text-lg sm:text-xl text-[#24171D]/95 drop-shadow-[0_1px_10px_rgba(251,245,242,0.7)]">
              <EditableSlot
                bindingPath="weddingDetails.blessingMessage"
                sectionId="weddingDetails"
                label="Wedding Message"
                fieldKind="long-text"
                currentValue={invitation.blessingMessage}
              >
                <span>{invitation.blessingMessage}</span>
              </EditableSlot>
            </p>

            <div className="mt-5">
              <MagnetButton
                onClick={isEditorPreview ? undefined : onOpenRsvp}
                ariaLabel="Confirm your attendance RSVP"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-[#2D1D24] px-6 py-3.5 font-mono-tech text-[11px] tracking-[0.2em] text-[#FBF5F2] uppercase shadow-xl hover:bg-[#B86B77] transition-colors">
                  {hasRsvped ? (
                    <EditableSlot
                      bindingPath="closing.rsvpUpdateAction"
                      sectionId="closing"
                      label="RSVP Update Label"
                      fieldKind="short-text"
                      currentValue={closing.rsvpUpdateAction}
                    >
                      <span>{closing.rsvpUpdateAction}</span>
                    </EditableSlot>
                  ) : (
                    <EditableSlot
                      bindingPath="closing.rsvpAction"
                      sectionId="closing"
                      label="RSVP Action Label"
                      fieldKind="short-text"
                      currentValue={closing.rsvpAction}
                    >
                      <span>{closing.rsvpAction}</span>
                    </EditableSlot>
                  )}
                  <ArrowUpRight className="h-4 w-4 text-[#E6B8C0]" />
                </span>
              </MagnetButton>
            </div>
          </div>

          {/* Foreground Couple Cutout positioned cleanly on right without obscuring typography */}
          {closing.coupleCutout && (
            <div
              className={`${
                isEditorPreview ? "pointer-events-auto" : "pointer-events-none"
              } hidden sm:flex md:col-span-4 lg:col-span-3 justify-end`}
            >
              <EditableSlot
                bindingPath="closing.coupleCutout"
                sectionId="closing"
                label="Closing Couple Portrait"
                fieldKind="image"
                currentValue={closing.coupleCutout}
                as="div"
              >
                <div className="w-[170px] md:w-[215px] lg:w-[235px] [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)]">
                  <img
                    src={closing.coupleCutout}
                    alt={`${firstSide.name} and ${secondSide.name}`}
                    width={801}
                    height={1112}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    className="w-full h-auto object-contain drop-shadow-[0_14px_24px_rgba(45,29,36,0.28)]"
                  />
                </div>
              </EditableSlot>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
