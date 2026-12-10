"use client";

import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Navigation,
  ExternalLink,
  Calendar,
  Clock,
  Plus,
  Minus,
} from "lucide-react";
import { SplitRevealText } from "../motion/SplitRevealText";
import { useBlushBliss } from "../context";
import { EditableSlot } from "../EditableSlot";
import { emitAnalyticsInteraction } from "@/lib/analytics/useInvitationTracker";

function getSlippyTiles(lat: number, lng: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const xFloat = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yFloat =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const cx = Math.floor(xFloat);
  const cy = Math.floor(yFloat);
  const offsetX = (xFloat - cx) * 256;
  const offsetY = (yFloat - cy) * 256;

  const tiles: { x: number; y: number; dx: number; dy: number; url: string }[] =
    [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tx = cx + dx;
      const ty = cy + dy;
      tiles.push({
        x: tx,
        y: ty,
        dx,
        dy,
        url: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
      });
    }
  }
  return { tiles, offsetX, offsetY };
}

/**
 * Section 6: Venue and Directions.
 * Restored verbatim from the original Blush & Bliss design:
 * large panoramic venue photo with clip-path reveal, dark `#2D1D24` postal address card,
 * interactive slippy map + detailed street vector underlay with zoom controls.
 */
export function VenueSection() {
  const { data, isEditorPreview } = useBlushBliss();
  const { venue, invitation } = data;

  const sectionRef = useRef<HTMLElement>(null);
  const photoMaskRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(15);
  const [failedTiles, setFailedTiles] = useState<Record<string, boolean>>({});
  const [shouldLoadTiles, setShouldLoadTiles] = useState(false);

  const { tiles, offsetX, offsetY } = getSlippyTiles(
    venue.coordinates.lat,
    venue.coordinates.lng,
    zoom
  );

  useEffect(() => {
    setFailedTiles({});
  }, [venue.coordinates.lat, venue.coordinates.lng, zoom]);

  // Lazy-load OpenStreetMap raster tiles only when the visitor approaches the Venue section
  useEffect(() => {
    const targetEl = mapContainerRef.current || sectionRef.current;
    if (!targetEl || shouldLoadTiles) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadTiles(true);
          io.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );
    io.observe(targetEl);
    return () => io.disconnect();
  }, [shouldLoadTiles]);

  const [photoRevealed, setPhotoRevealed] = useState(isEditorPreview);

  useEffect(() => {
    if (isEditorPreview || photoRevealed || !photoMaskRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhotoRevealed(true);
      return;
    }

    const el = photoMaskRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setPhotoRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isEditorPreview, photoRevealed]);

  return (
    <section
      ref={sectionRef}
      id="venue"
      data-section-id="venue"
      className="relative overflow-hidden bg-[#F3E4E1] text-[#24171D] py-12 sm:py-16 border-y border-[#B86B77]/20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#8F4A56] uppercase">
              VENUE AND DIRECTIONS
            </span>
            <EditableSlot
              bindingPath="venue.name"
              sectionId="venue"
              label="Venue Name"
              fieldKind="short-text"
              currentValue={venue.name}
              as="div"
            >
              <SplitRevealText
                text={venue.name}
                triggerOnScroll
                mode="words"
                className="mt-1 font-display text-5xl sm:text-6xl md:text-7xl leading-[0.88] text-[#24171D]"
              />
            </EditableSlot>
          </div>
          <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#8F4A56] uppercase">
            <EditableSlot
              bindingPath="venue.city"
              sectionId="venue"
              label="Venue City"
              fieldKind="short-text"
              currentValue={venue.city}
            >
              <span>{venue.cityState}</span>
            </EditableSlot>
          </span>
        </div>

        {/* Top Large Venue Photograph */}
        <EditableSlot
          bindingPath="venue.photo"
          sectionId="venue"
          label="Venue Photograph"
          fieldKind="image"
          currentValue={venue.photo}
          as="div"
        >
          <div
            ref={photoMaskRef}
            className="overflow-hidden bg-[#2D1D24] shadow-[0_18px_40px_rgba(45,29,36,0.14)] transition-[clip-path] duration-700 ease-out"
            style={{
              clipPath: photoRevealed
                ? "inset(0% 0% 0% 0% round 20px)"
                : "inset(6% 6% 6% 6% round 28px)",
            }}
          >
            <img
              src={venue.photo}
              alt={`${venue.name} in ${venue.cityState}`}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              width={1376}
              height={768}
              className="w-full h-[220px] sm:h-[320px] md:h-[380px] object-cover"
            />
          </div>
        </EditableSlot>

        {/* Practical Address, Details + Recognizable Cartographic Map */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Postal Address & Ceremony Summary */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-[#2D1D24] p-6 sm:p-7 text-[#FBF5F2] shadow-xl">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B86B77] text-[#FBF5F2]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <span className="font-mono-tech text-[9px] tracking-[0.2em] text-[#E6B8C0] uppercase">
                    POSTAL ADDRESS
                  </span>
                  <h3 className="mt-0.5 font-display text-3xl text-[#FBF5F2]">
                    <EditableSlot
                      bindingPath="venue.name"
                      sectionId="venue"
                      label="Venue Name"
                      fieldKind="short-text"
                      currentValue={venue.name}
                    >
                      <span>{venue.name}</span>
                    </EditableSlot>
                  </h3>
                  <p className="mt-1 text-sm text-[#E2CEB8] leading-relaxed">
                    <EditableSlot
                      bindingPath="venue.fullPostalAddress"
                      sectionId="venue"
                      label="Venue Full Address"
                      fieldKind="long-text"
                      currentValue={venue.fullPostalAddress}
                    >
                      <span>{venue.fullPostalAddress}</span>
                    </EditableSlot>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E6B8C0]/15 text-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#E6B8C0] shrink-0" />
                  <EditableSlot
                    bindingPath="weddingDetails.weddingDate"
                    sectionId="weddingDetails"
                    label="Wedding Date"
                    fieldKind="date"
                    currentValue={invitation.weddingDateRaw}
                  >
                    <span>{invitation.dateDisplay}</span>
                  </EditableSlot>
                </div>
                {invitation.muhurthamTimeDisplay && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#E6B8C0] shrink-0" />
                    <EditableSlot
                      bindingPath="weddingDetails.muhurthamTime"
                      sectionId="weddingDetails"
                      label="Muhurtham Time"
                      fieldKind="time"
                      currentValue={invitation.muhurthamTimeRaw}
                    >
                      <span>{invitation.muhurthamTimeDisplay}</span>
                    </EditableSlot>
                  </div>
                )}
              </div>

              {venue.transportInfo && (
                <div className="pt-3 border-t border-[#E6B8C0]/15">
                  <span className="block font-mono-tech text-[9px] tracking-[0.18em] text-[#E6B8C0] uppercase mb-1">
                    ARRIVAL &amp; TRANSPORT
                  </span>
                  <p className="text-xs sm:text-sm text-[#E2CEB8]/90 leading-relaxed">
                    <EditableSlot
                      bindingPath="venue.transportInfo"
                      sectionId="venue"
                      label="Arrival & Transport Info"
                      fieldKind="long-text"
                      currentValue={venue.transportInfo}
                    >
                      <span>{venue.transportInfo}</span>
                    </EditableSlot>
                  </p>
                </div>
              )}
            </div>

            <a
              href={venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                if (!isEditorPreview) emitAnalyticsInteraction("map_click", "venue", { source: "venue_cta" });
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B86B77] px-5 py-3.5 font-mono-tech text-[11px] tracking-[0.18em] text-[#FBF5F2] uppercase hover:bg-[#8F4A56] transition-colors"
            >
              <Navigation className="h-4 w-4" />
              <span>OPEN IN GOOGLE MAPS</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Recognizable Cartographic Map (Raster OSM Tiles + Detailed Street Vector Fallback) */}
          <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-3xl border border-[#B86B77]/30 bg-[#EFE7E2] shadow-lg min-h-[290px] sm:min-h-[340px]">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#FBF5F2] border-b border-[#B86B77]/20">
              <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#8F4A56] uppercase">
                MAP · {venue.cityState} ({venue.coordinates.lat.toFixed(4)}° N,{" "}
                {venue.coordinates.lng.toFixed(4)}° E)
              </span>
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (!isEditorPreview) emitAnalyticsInteraction("map_click", "venue", { source: "map_header" });
                }}
                className="font-mono-tech text-[10px] tracking-[0.14em] text-[#2D1D24] underline underline-offset-2 hover:text-[#B86B77]"
              >
                Directions ↗
              </a>
            </div>

            <div ref={mapContainerRef} className="relative flex-1 min-h-[250px] overflow-hidden bg-[#EDE5DD]">
              {/* Detailed Architectural Cartographic Vector Map Underlay */}
              <svg
                viewBox="0 0 640 360"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
                aria-label={`Street map centered on ${venue.name}`}
              >
                <rect width="640" height="360" fill="#EDE5DD" />
                <path
                  d="M20,20 L230,20 L210,145 L20,165 Z"
                  fill="#DCE5D8"
                />
                <path
                  d="M405,210 L620,210 L620,340 L430,340 Z"
                  fill="#DCE5D8"
                />
                <path
                  d="M0,115 L640,148 M0,265 L640,225 M160,0 L195,360 M475,0 L435,360"
                  stroke="#FFFFFF"
                  strokeWidth="7"
                />
                <path
                  d="M0,210 L315,175 L640,70 M295,0 L315,175 L345,360"
                  stroke="#F7D9A8"
                  strokeWidth="12"
                />
                <path
                  d="M0,210 L315,175 L640,70 M295,0 L315,175 L345,360"
                  stroke="#D9B27C"
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle
                  cx="315"
                  cy="175"
                  r="24"
                  fill="#EDE5DD"
                  stroke="#D9B27C"
                  strokeWidth="5"
                />
                <text
                  x="82"
                  y="196"
                  fill="#5B4D47"
                  fontSize="11"
                  fontFamily="var(--font-bb-mono), Space Mono, monospace"
                  transform="rotate(-6 82 196)"
                >
                  BHAVANI SINGH ROAD
                </text>
                <text
                  x="360"
                  y="138"
                  fill="#5B4D47"
                  fontSize="10"
                  fontFamily="var(--font-bb-mono), Space Mono, monospace"
                  transform="rotate(-17 360 138)"
                >
                  TONK ROAD / JLN MARG
                </text>
                <text
                  x="64"
                  y="88"
                  fill="#4B604C"
                  fontSize="10"
                  fontFamily="var(--font-bb-mono), Space Mono, monospace"
                >
                  CENTRAL GARDENS
                </text>
              </svg>

              {/* Slippy Map Raster Tiles Centered on Configured Coordinates (lazy-loaded near viewport) */}
              {shouldLoadTiles && (
                <div
                  className="pointer-events-none absolute left-1/2 top-1/2 z-[1]"
                  style={{
                    transform: `translate(${-offsetX}px, ${-offsetY}px)`,
                  }}
                >
                  {tiles.map((t) => {
                    const key = `${zoom}-${t.x}-${t.y}`;
                    if (failedTiles[key]) return null;
                    return (
                      <img
                        key={key}
                        src={t.url}
                        alt=""
                        width={256}
                        height={256}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        onError={() =>
                          setFailedTiles((prev) => ({ ...prev, [key]: true }))
                        }
                        style={{
                          position: "absolute",
                          left: `${t.dx * 256}px`,
                          top: `${t.dy * 256}px`,
                          width: "256px",
                          height: "256px",
                          maxWidth: "none",
                        }}
                      />
                    );
                  })}
                </div>
              )}

              {/* Venue Destination Marker Pin */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full z-10 flex flex-col items-center">
                <div className="rounded-full bg-[#2D1D24] px-3 py-1 text-[10px] font-mono-tech tracking-wider text-[#FBF5F2] shadow-lg whitespace-nowrap mb-1">
                  {venue.name}
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B86B77] text-[#FBF5F2] ring-4 ring-[#B86B77]/30 shadow-md">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>

              {/* Zoom Controls */}
              <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(17, z + 1))}
                  aria-label="Zoom in map"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF5F2]/95 text-[#24171D] shadow border border-[#B86B77]/30 hover:bg-[#B86B77] hover:text-[#FBF5F2] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(13, z - 1))}
                  aria-label="Zoom out map"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF5F2]/95 text-[#24171D] shadow border border-[#B86B77]/30 hover:bg-[#B86B77] hover:text-[#FBF5F2] transition-colors cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
