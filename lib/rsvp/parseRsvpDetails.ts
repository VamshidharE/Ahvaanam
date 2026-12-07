export interface NormalizedRsvpEntry {
  guest_name: string;
  phone: string;
  isVisitorToken: boolean;
  attending: boolean;
  guest_count: number;
  ceremonies: string[];
  blessings: string;
  rawMessage: string;
  created_at: string;
}

/**
 * Splits a persisted RSVP message ("Ceremonies: A, B — Warm blessing...")
 * into structured ceremony names and the guest's blessing note.
 */
export function parseRsvpMessage(message?: string | null): {
  ceremonies: string[];
  blessings: string;
} {
  const raw = typeof message === "string" ? message.trim() : "";
  if (!raw) return { ceremonies: [], blessings: "" };

  if (raw.startsWith("Ceremonies:")) {
    const separatorIdx = raw.indexOf(" — ");
    const ceremoniesSection =
      separatorIdx === -1
        ? raw.slice("Ceremonies:".length)
        : raw.slice("Ceremonies:".length, separatorIdx);
    const blessingsSection =
      separatorIdx === -1 ? "" : raw.slice(separatorIdx + 3).trim();

    // Ceremony choices may contain a comma inside dates like "(December 13, 2026)"
    // Split cleanly after closing parenthesis "), " when present, otherwise fall back to comma.
    const parsedCeremonies = ceremoniesSection
      .split(/\),\s+/)
      .map((item, idx, arr) => {
        const trimmed = item.trim();
        if (!trimmed) return "";
        if (idx < arr.length - 1 && trimmed.includes("(") && !trimmed.endsWith(")")) {
          return `${trimmed})`;
        }
        return trimmed;
      })
      .filter(Boolean);

    return { ceremonies: parsedCeremonies, blessings: blessingsSection };
  }

  return { ceremonies: [], blessings: raw };
}

export function normalizeRsvpRow(row: any): NormalizedRsvpEntry {
  const rawPhone = typeof row?.phone === "string" ? row.phone.trim() : "";
  const isVisitorToken =
    rawPhone.startsWith("vt_") || rawPhone.startsWith("guest_");
  const { ceremonies, blessings } = parseRsvpMessage(row?.message);

  return {
    guest_name: (row?.guest_name || "Guest").trim(),
    phone: isVisitorToken ? "" : rawPhone,
    isVisitorToken,
    attending: row?.attending !== false,
    guest_count: Math.max(1, Number(row?.guest_count ?? row?.guestCount ?? 1) || 1),
    ceremonies: Array.isArray(row?.ceremonies) ? row.ceremonies : ceremonies,
    blessings,
    rawMessage: typeof row?.message === "string" ? row.message.trim() : "",
    created_at: row?.created_at || new Date().toISOString(),
  };
}

export function computeRsvpAnalytics(rsvps: NormalizedRsvpEntry[]) {
  const totalRsvps = rsvps.length;
  const acceptedRsvps = rsvps.filter((r) => r.attending).length;
  const declinedRsvps = rsvps.filter((r) => !r.attending).length;
  const totalGuestsAttending = rsvps
    .filter((r) => r.attending)
    .reduce((sum, r) => sum + r.guest_count, 0);
  const acceptanceRate =
    totalRsvps > 0 ? Math.round((acceptedRsvps / totalRsvps) * 100) : 0;
  const rsvpsWithMobile = rsvps.filter((r) => Boolean(r.phone)).length;
  const rsvpsWithBlessings = rsvps.filter((r) => Boolean(r.blessings)).length;

  const ceremonyCountsMap: Record<string, number> = {};
  rsvps.forEach((r) => {
    if (!r.attending) return;
    r.ceremonies.forEach((c) => {
      ceremonyCountsMap[c] = (ceremonyCountsMap[c] || 0) + 1;
    });
  });

  const ceremonyBreakdown = Object.entries(ceremonyCountsMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const lastRsvp =
    rsvps.length > 0
      ? new Date(
          Math.max(...rsvps.map((r) => new Date(r.created_at).getTime() || 0))
        ).toISOString()
      : null;

  return {
    totalRsvps,
    acceptedRsvps,
    declinedRsvps,
    totalGuestsAttending,
    acceptanceRate,
    rsvpsWithMobile,
    rsvpsWithBlessings,
    ceremonyBreakdown,
    lastRsvp,
  };
}

export function getInviteLikesCount(config: any): number {
  if (!config || typeof config !== "object") return 0;
  const inner =
    "category" in config && "config" in config && config.config
      ? config.config
      : config;
  if (Array.isArray(config._likeTokens)) {
    return config._likeTokens.length;
  }
  if (Array.isArray(inner._likeTokens)) {
    return inner._likeTokens.length;
  }
  const numeric = Number(config._likesCount ?? inner._likesCount);
  return Number.isFinite(numeric) && numeric > 0 ? Math.floor(numeric) : 0;
}
