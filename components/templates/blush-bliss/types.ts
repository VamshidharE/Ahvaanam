export type CeremonyFloraKey = "haldi" | "mehendi" | "wedding" | "reception";
export type GalleryAspectHint = "portrait" | "landscape" | "square" | "tall";

export interface FamilyMemberLine {
  label: string;
  value: string;
}

export interface BlushBlissFamilySideConfig {
  firstName: string;
  name: string;
  surname: string;
  familyTitle: string;
  relationshipPrefix: string;
  fatherName?: string;
  motherName?: string;
  grandparentsNames?: string;
  familyLocation?: string;
  familyPhoto?: string;
  familyPhotoSrcSet?: string;
  familyPhotoPosition?: string;
  familyPhotoAspect?: "4/3" | "3/2";
  familyPhotoAlt?: string;
  additionalMembers?: FamilyMemberLine[];
}

export interface BlushBlissGalleryPhoto {
  id: string;
  src: string;
  srcSet?: string;
  fullSrc?: string;
  alt: string;
  width?: number;
  height?: number;
  /** Legacy optional fields kept solely for backward compatibility with older saved invitations */
  caption?: string;
  aspect?: GalleryAspectHint;
  focalPosition?: string;
}

export interface BlushBlissEventItem {
  id: string;
  enabled: boolean;
  name: string;
  eventType?: "main-wedding" | "custom";
  venueRef?: "main-venue" | "independent";
  date: string;
  startTime: string;
  endTime?: string;
  timeDisplay?: string;
  venue: string;
  location: string;
  shortDescription?: string;
  imageSrc: string;
  imageAlt?: string;
  mapsUrl: string;
  showMap?: boolean;
  floraKey: CeremonyFloraKey;
  /** Derived semantic relationship flags (true when bound to main Wedding Details / Venue) */
  isMainWeddingSynced?: boolean;
  isMainVenueSynced?: boolean;
}

export interface BlushBlissCarouselClip {
  id: string;
  videoSrc: string;
  /** Optional editor-only identifier for clip organization; never rendered on the invitation */
  title?: string;
  /** Legacy optional fields kept solely for backward compatibility with older saved data */
  posterSrc?: string;
  caption?: string;
}

export interface BlushBlissVenueConfig {
  id?: string;
  enabled: boolean;
  name: string;
  photo: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
  fullPostalAddress: string;
  coordinates: { lat: number; lng: number };
  mapsUrl: string;
  transportInfo?: string;
}

export interface BlushBlissNormalizedData {
  clientId: string;
  themeId: "blush-bliss";
  sectionOrder: string[];
  sections: {
    showHero: boolean;
    showDetails: boolean;
    showFamilies: boolean;
    showCelebrations: boolean;
    showGallery: boolean;
    showVenue: boolean;
    showClosing: boolean;
    showFooter: boolean;
  };
  invitation: {
    mantra: string;
    heading: string;
    blessingMessage: string;
    weddingDateRaw: string;
    dateDisplay: string;
    dateShort: string;
    dateRange: string;
    muhurthamLabel: string;
    muhurthamTimeRaw: string;
    muhurthamTimeDisplay: string;
    timezone: string;
    targetIso: string;
    mainVenue: string;
    city: string;
    state: string;
    cityState: string;
  };
  hero: {
    enabled: boolean;
    coupleCutout: string;
    showOpeningCurtain: boolean;
    showButterfly: boolean;
    rsvpButtonLabel: string;
  };
  families: {
    enabled: boolean;
    eyebrow: string;
    sectionHeading: string;
    connectingLine: string;
    primarySide: "bride" | "groom";
    brideSide: BlushBlissFamilySideConfig;
    groomSide: BlushBlissFamilySideConfig;
    firstSide: BlushBlissFamilySideConfig;
    secondSide: BlushBlissFamilySideConfig;
    firstRoleLabel: string;
    secondRoleLabel: string;
  };
  celebrationsSection: {
    enabled: boolean;
    eyebrow: string;
    heading: string;
    events: Array<
      BlushBlissEventItem & {
        resolvedDateDisplay: string;
        resolvedTimeDisplay: string;
      }
    >;
  };
  gallerySection: {
    enabled: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    photos: BlushBlissGalleryPhoto[];
  };
  venue: BlushBlissVenueConfig & {
    cityState: string;
  };
  closing: {
    enabled: boolean;
    heading: string;
    coupleCutout: string;
    rsvpAction: string;
    rsvpUpdateAction: string;
    carouselClips: BlushBlissCarouselClip[];
  };
  music: {
    enabled: boolean;
    file: string;
    autoplay: boolean;
    volume: number;
  };
  rsvp: {
    enabled: boolean;
    whatsappNumber?: string;
  };
  footer: {
    enabled: boolean;
  };
}
