import { createBlushBlissDefaults } from "./defaults";
import {
  buildTargetIso,
  deriveDateRangeDisplay,
  formatTime12,
  formatWeddingDate,
  normalizeTimezoneOffset,
  toIsoDateString,
  toTime24String,
} from "./dateUtils";
import type {
  BlushBlissCarouselClip,
  BlushBlissEventItem,
  BlushBlissFamilySideConfig,
  BlushBlissGalleryPhoto,
  BlushBlissNormalizedData,
  CeremonyFloraKey,
} from "./types";

function nonEmpty(val: unknown, fallback: string): string {
  return typeof val === "string" && val.trim().length > 0 ? val : fallback;
}

function firstTokenUpper(fullName: string, explicitFirst?: string): string {
  if (typeof explicitFirst === "string" && explicitFirst.trim().length > 0) {
    return explicitFirst.trim().toUpperCase();
  }
  const part = fullName.trim().split(/\s+/)[0] || fullName.trim();
  return part.toUpperCase();
}

function normalizeFamilySide(
  rawSide: any,
  defSide: BlushBlissFamilySideConfig
): BlushBlissFamilySideConfig {
  const s = rawSide || {};
  const fullName = nonEmpty(s.name, defSide.name);
  const firstName = firstTokenUpper(fullName, s.firstName);
  const surname = nonEmpty(s.surname, defSide.surname);

  return {
    firstName,
    name: fullName,
    surname,
    familyTitle: nonEmpty(s.familyTitle, defSide.familyTitle),
    relationshipPrefix: nonEmpty(s.relationshipPrefix, defSide.relationshipPrefix),
    fatherName: s.fatherName !== undefined ? String(s.fatherName) : defSide.fatherName,
    motherName: s.motherName !== undefined ? String(s.motherName) : defSide.motherName,
    grandparentsNames:
      s.grandparentsNames !== undefined ? String(s.grandparentsNames) : defSide.grandparentsNames,
    familyLocation:
      s.familyLocation !== undefined ? String(s.familyLocation) : defSide.familyLocation,
    familyPhoto: s.familyPhoto !== undefined ? String(s.familyPhoto) : defSide.familyPhoto,
    familyPhotoSrcSet:
      s.familyPhoto !== undefined && s.familyPhoto !== defSide.familyPhoto
        ? undefined
        : s.familyPhotoSrcSet ?? defSide.familyPhotoSrcSet,
    familyPhotoPosition: nonEmpty(
      s.familyPhotoPosition,
      defSide.familyPhotoPosition || "50% 36%"
    ),
    familyPhotoAspect: s.familyPhotoAspect === "3/2" ? "3/2" : "4/3",
    familyPhotoAlt: nonEmpty(s.familyPhotoAlt, defSide.familyPhotoAlt || defSide.familyTitle),
    additionalMembers: Array.isArray(s.additionalMembers)
      ? s.additionalMembers.map((m: any) => ({
          label: String(m?.label || ""),
          value: String(m?.value || ""),
        }))
      : defSide.additionalMembers || [],
  };
}

export function mapInvitationConfigToBlushBliss(
  rawPayload: any,
  clientId: string = ""
): BlushBlissNormalizedData {
  const defaults = createBlushBlissDefaults();
  const isWrapped =
    rawPayload &&
    typeof rawPayload === "object" &&
    "category" in rawPayload &&
    "config" in rawPayload;
  const config = isWrapped ? rawPayload.config || {} : rawPayload || {};

  // 1. Authoritative Wedding Details (Single Source of Truth)
  const rawWd = config.weddingDetails || {};
  const weddingDateRaw = toIsoDateString(
    rawWd.weddingDate || config.date || config.countdown?.targetDate || defaults.weddingDetails.weddingDate
  ) || defaults.weddingDetails.weddingDate;
  const muhurthamTimeRaw = toTime24String(
    rawWd.muhurthamTime || config.time || defaults.weddingDetails.muhurthamTime
  ) || defaults.weddingDetails.muhurthamTime;
  const timezone = normalizeTimezoneOffset(
    rawWd.timezone || config.countdown?.timezone || defaults.weddingDetails.timezone
  );
  const targetIso = buildTargetIso(weddingDateRaw, muhurthamTimeRaw, timezone);

  const dateDisplay = formatWeddingDate(weddingDateRaw, false) || "October 17, 2027";
  const dateShort = formatWeddingDate(weddingDateRaw, true) || "Oct 17, 2027";
  const muhurthamTimeDisplay =
    muhurthamTimeRaw ? formatTime12(muhurthamTimeRaw) : "";

  // 2. Authoritative Couple & Families
  const primarySide: "bride" | "groom" =
    (config.couple?.primarySide || config.primarySide || "bride") === "groom"
      ? "groom"
      : "bride";

  const brideSide = normalizeFamilySide(
    config.couple?.bride,
    defaults.couple.bride as BlushBlissFamilySideConfig
  );
  const groomSide = normalizeFamilySide(
    config.couple?.groom,
    defaults.couple.groom as BlushBlissFamilySideConfig
  );

  const firstSide = primarySide === "groom" ? groomSide : brideSide;
  const secondSide = primarySide === "groom" ? brideSide : groomSide;
  const firstRoleLabel = primarySide === "groom" ? "GROOM'S FAMILY" : "BRIDE'S FAMILY";
  const secondRoleLabel = primarySide === "groom" ? "BRIDE'S FAMILY" : "GROOM'S FAMILY";

  // 3. Venue
  const rawVenue = config.venue && typeof config.venue === "object" ? config.venue : {};
  const defVenue = defaults.venue;
  const venueCity = nonEmpty(rawVenue.city, defVenue.city);
  const venueState = nonEmpty(rawVenue.state, defVenue.state);
  const venueCityState = [venueCity, venueState].filter(Boolean).join(", ");
  const venueName = nonEmpty(rawVenue.name || rawVenue.venueName, defVenue.name);
  const rawLat = Number(rawVenue.coordinates?.lat);
  const rawLng = Number(rawVenue.coordinates?.lng);
  const coordinates = {
    lat: Number.isFinite(rawLat) && rawLat !== 0 ? rawLat : defVenue.coordinates.lat,
    lng: Number.isFinite(rawLng) && rawLng !== 0 ? rawLng : defVenue.coordinates.lng,
  };

  // 4. Celebrations / Events
  const rawEvents: any[] = Array.isArray(config.events)
    ? config.events
    : defaults.events;

  const validFlora: CeremonyFloraKey[] = ["haldi", "mehendi", "wedding", "reception"];
  const mappedEvents = rawEvents.map((ev, idx) => {
    const floraKey: CeremonyFloraKey = validFlora.includes(ev?.floraKey)
      ? ev.floraKey
      : validFlora[idx % validFlora.length];

    // Semantic main-wedding ceremony detection with safe legacy migration
    const isMainWeddingSynced =
      ev?.eventType === "main-wedding" ||
      Boolean(ev?.linkToMainWedding) ||
      (!ev?.eventType &&
        ev?.id === "wedding" &&
        (!ev?.date || toIsoDateString(ev.date) === weddingDateRaw));

    const mainMapsUrl = nonEmpty(
      rawVenue.mapsUrl,
      `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`
    );

    // Semantic shared main-venue resolution with safe legacy preservation
    const isMainVenueSynced =
      ev?.venueRef === "main-venue" ||
      (!ev?.venueRef &&
        isMainWeddingSynced &&
        (!ev?.venue ||
          String(ev.venue).trim().toLowerCase() === venueName.trim().toLowerCase()));

    const rawEvDate = isMainWeddingSynced
      ? weddingDateRaw
      : String(ev?.date || weddingDateRaw);
    const rawEvStart = isMainWeddingSynced
      ? muhurthamTimeRaw
      : String(ev?.startTime || ev?.time || "17:30");
    const rawEvEnd = isMainWeddingSynced ? "" : String(ev?.endTime || "");

    const resolvedDateDisplay = formatWeddingDate(rawEvDate, false) || rawEvDate;
    let resolvedTimeDisplay = String(ev?.timeDisplay || "");
    if (!resolvedTimeDisplay) {
      const startFmt = formatTime12(rawEvStart) || rawEvStart;
      if (isMainWeddingSynced) {
        const lbl = nonEmpty(rawWd.muhurthamLabel, defaults.weddingDetails.muhurthamLabel);
        resolvedTimeDisplay = startFmt ? `${startFmt} (${lbl})` : lbl;
      } else if (rawEvEnd && rawEvEnd.trim()) {
        const endFmt = formatTime12(rawEvEnd) || rawEvEnd;
        resolvedTimeDisplay = `${startFmt} – ${endFmt}`;
      } else {
        resolvedTimeDisplay = startFmt;
      }
    }

    const evItem: BlushBlissEventItem & {
      resolvedDateDisplay: string;
      resolvedTimeDisplay: string;
    } = {
      id: String(ev?.id || `event-${idx}`),
      enabled: ev?.enabled !== false,
      eventType: isMainWeddingSynced ? "main-wedding" : "custom",
      venueRef: isMainVenueSynced ? "main-venue" : "independent",
      name: nonEmpty(ev?.name || ev?.title, "Wedding Celebration"),
      date: rawEvDate,
      startTime: rawEvStart,
      endTime: rawEvEnd,
      timeDisplay: String(ev?.timeDisplay || ""),
      venue: isMainVenueSynced ? venueName : nonEmpty(ev?.venue, venueName),
      location: isMainVenueSynced ? venueCityState : nonEmpty(ev?.location, venueCityState),
      shortDescription:
        ev?.shortDescription !== undefined
          ? String(ev.shortDescription)
          : String(ev?.description || ""),
      imageSrc: nonEmpty(
        ev?.imageSrc || ev?.image,
        defaults.events[idx % defaults.events.length]?.imageSrc ||
          "/templates/blush-bliss/photos/event-wedding.webp"
      ),
      imageAlt: nonEmpty(ev?.imageAlt, ev?.name || ev?.title || "Wedding celebration"),
      mapsUrl: isMainVenueSynced
        ? mainMapsUrl
        : nonEmpty(ev?.mapsUrl || ev?.mapsLink, mainMapsUrl),
      floraKey,
      isMainWeddingSynced,
      isMainVenueSynced,
      resolvedDateDisplay,
      resolvedTimeDisplay,
    };
    return evItem;
  });

  const enabledEvents = mappedEvents.filter((e) => e.enabled !== false);
  const explicitDateRange =
    typeof rawWd.dateRange === "string" ? rawWd.dateRange.trim() : "";
  const dateRange =
    explicitDateRange ||
    deriveDateRangeDisplay(
      enabledEvents.map((e) => e.date),
      weddingDateRaw
    );

  // 5. Gallery Photos (unlimited items)
  const rawGallery = config.gallery || {};
  const rawPhotos: any[] = Array.isArray(rawGallery.photos)
    ? rawGallery.photos
    : defaults.gallery.photos;

  const photos: BlushBlissGalleryPhoto[] = rawPhotos
    .filter((p) => p && (p.src || typeof p === "string"))
    .map((p, idx) => {
      if (typeof p === "string") {
        return {
          id: `gal-${idx}`,
          src: p,
          fullSrc: p,
          alt: `Wedding photograph ${idx + 1}`,
          aspect: "portrait" as const,
          focalPosition: "50% 50%",
        };
      }
      const isDefaultSrc = defaults.gallery.photos.some((d) => d.src === p.src);
      return {
        id: String(p.id || `gal-${idx}`),
        src: String(p.src),
        srcSet: isDefaultSrc ? p.srcSet : undefined,
        fullSrc: nonEmpty(p.fullSrc, String(p.src)),
        alt: nonEmpty(p.alt || p.caption, `Wedding moment ${idx + 1}`),
        caption: p.caption !== undefined ? String(p.caption) : undefined,
        aspect: (["portrait", "landscape", "square", "tall"].includes(p.aspect)
          ? p.aspect
          : "portrait") as BlushBlissGalleryPhoto["aspect"],
        focalPosition: nonEmpty(p.focalPosition, "50% 50%"),
      };
    });

  // 6. Closing & Video Carousel Clips
  const rawClosing = config.closing || {};
  const rawClips: any[] = Array.isArray(rawClosing.carouselClips)
    ? rawClosing.carouselClips
    : defaults.closing.carouselClips;

  const carouselClips: BlushBlissCarouselClip[] = rawClips
    .filter((c) => c && (c.videoSrc || c.posterSrc))
    .map((c, idx) => ({
      id: String(c.id || `clip-${idx}`),
      videoSrc: String(c.videoSrc || ""),
      posterSrc: nonEmpty(
        c.posterSrc,
        "/templates/blush-bliss/video/posters/carousel-1.webp"
      ),
      caption: nonEmpty(c.caption, `Moment ${idx + 1}`),
    }));

  // 7. Section visibility & order
  const sectionsFlags = config.sections || {};
  const sectionOrder = Array.isArray(config.sectionOrder) && config.sectionOrder.length > 0
    ? config.sectionOrder
    : [...defaults.sectionOrder];

  return {
    clientId,
    themeId: "blush-bliss",
    sectionOrder,
    sections: {
      showHero: sectionsFlags.showHero !== false && config.hero?.enabled !== false,
      showDetails: sectionsFlags.showDetails !== false,
      showFamilies:
        sectionsFlags.showFamilies !== false && config.families?.enabled !== false,
      showCelebrations:
        sectionsFlags.showCelebrations !== false &&
        config.celebrationsSection?.enabled !== false,
      showGallery:
        sectionsFlags.showGallery !== false && config.gallery?.enabled !== false,
      showVenue: sectionsFlags.showVenue !== false && rawVenue.enabled !== false,
      showClosing:
        sectionsFlags.showClosing !== false && rawClosing.enabled !== false,
      showFooter:
        sectionsFlags.showFooter !== false && config.footer?.enabled !== false,
    },
    invitation: {
      mantra:
        rawWd.mantra !== undefined
          ? String(rawWd.mantra)
          : defaults.weddingDetails.mantra,
      heading: nonEmpty(rawWd.heading, defaults.weddingDetails.heading),
      blessingMessage: nonEmpty(
        rawWd.blessingMessage,
        defaults.weddingDetails.blessingMessage
      ),
      weddingDateRaw,
      dateDisplay,
      dateShort,
      dateRange,
      muhurthamLabel: nonEmpty(
        rawWd.muhurthamLabel,
        defaults.weddingDetails.muhurthamLabel
      ),
      muhurthamTimeRaw,
      muhurthamTimeDisplay,
      timezone,
      targetIso,
      mainVenue: venueName,
      city: venueCity,
      state: venueState,
      cityState: venueCityState,
    },
    hero: {
      enabled: config.hero?.enabled !== false,
      coupleCutout: nonEmpty(config.hero?.coupleCutout, defaults.hero.coupleCutout),
      showOpeningCurtain: config.hero?.showOpeningCurtain !== false,
      rsvpButtonLabel: nonEmpty(
        config.hero?.rsvpButtonLabel,
        defaults.hero.rsvpButtonLabel
      ),
    },
    families: {
      enabled:
        sectionsFlags.showFamilies !== false && config.families?.enabled !== false,
      eyebrow: nonEmpty(config.families?.eyebrow, defaults.families.eyebrow),
      sectionHeading: nonEmpty(
        config.families?.sectionHeading,
        defaults.families.sectionHeading
      ),
      connectingLine: nonEmpty(
        config.families?.connectingLine,
        defaults.families.connectingLine
      ),
      primarySide,
      brideSide,
      groomSide,
      firstSide,
      secondSide,
      firstRoleLabel,
      secondRoleLabel,
    },
    celebrationsSection: {
      enabled:
        sectionsFlags.showCelebrations !== false &&
        config.celebrationsSection?.enabled !== false,
      eyebrow: nonEmpty(
        config.celebrationsSection?.eyebrow,
        defaults.celebrationsSection.eyebrow
      ),
      heading: nonEmpty(
        config.celebrationsSection?.heading,
        defaults.celebrationsSection.heading
      ),
      events: enabledEvents,
    },
    gallerySection: {
      enabled:
        sectionsFlags.showGallery !== false && config.gallery?.enabled !== false,
      eyebrow: nonEmpty(rawGallery.eyebrow, defaults.gallery.eyebrow),
      heading: nonEmpty(rawGallery.heading, defaults.gallery.heading),
      subtitle: nonEmpty(rawGallery.subtitle, defaults.gallery.subtitle),
      photos,
    },
    venue: {
      enabled: sectionsFlags.showVenue !== false && rawVenue.enabled !== false,
      name: venueName,
      photo: nonEmpty(rawVenue.photo, defVenue.photo),
      addressLine1: nonEmpty(rawVenue.addressLine1, defVenue.addressLine1),
      city: venueCity,
      state: venueState,
      postalCode: rawVenue.postalCode !== undefined ? String(rawVenue.postalCode) : defVenue.postalCode,
      country: nonEmpty(rawVenue.country, defVenue.country),
      fullPostalAddress: nonEmpty(
        rawVenue.fullPostalAddress,
        [rawVenue.addressLine1 || defVenue.addressLine1, venueCityState, rawVenue.postalCode || defVenue.postalCode, rawVenue.country || defVenue.country]
          .filter(Boolean)
          .join(", ")
      ),
      coordinates,
      mapsUrl: nonEmpty(
        rawVenue.mapsUrl,
        `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`
      ),
      transportInfo:
        rawVenue.transportInfo !== undefined
          ? String(rawVenue.transportInfo)
          : defVenue.transportInfo,
      cityState: venueCityState,
    },
    closing: {
      enabled:
        sectionsFlags.showClosing !== false && rawClosing.enabled !== false,
      heading: nonEmpty(rawClosing.heading, defaults.closing.heading),
      coupleCutout:
        rawClosing.coupleCutout !== undefined
          ? String(rawClosing.coupleCutout)
          : defaults.closing.coupleCutout,
      rsvpAction: nonEmpty(rawClosing.rsvpAction, defaults.closing.rsvpAction),
      rsvpUpdateAction: nonEmpty(
        rawClosing.rsvpUpdateAction,
        defaults.closing.rsvpUpdateAction
      ),
      carouselClips,
    },
    music: {
      enabled: config.music?.enabled !== false,
      file: nonEmpty(config.music?.file, defaults.music.file),
      autoplay: config.music?.autoplay !== false,
      volume:
        typeof config.music?.volume === "number" &&
        config.music.volume >= 0 &&
        config.music.volume <= 1
          ? config.music.volume
          : defaults.music.volume,
    },
    rsvp: {
      enabled: config.rsvp?.enabled !== false,
      whatsappNumber: String(config.rsvp?.whatsappNumber || ""),
    },
    footer: {
      enabled: sectionsFlags.showFooter !== false && config.footer?.enabled !== false,
    },
  };
}
