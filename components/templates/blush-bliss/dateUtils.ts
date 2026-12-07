const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Parses an ISO date ("YYYY-MM-DD") or recognizable date string into { year, month (1-12), day }.
 */
export function parseCalendarDate(input?: string): { year: number; month: number; day: number } | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (year >= 1900 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    return {
      year: parsed.getFullYear(),
      month: parsed.getMonth() + 1,
      day: parsed.getDate(),
    };
  }
  return null;
}

export function toIsoDateString(input?: string): string {
  const cal = parseCalendarDate(input);
  if (!cal) return "";
  return `${cal.year}-${String(cal.month).padStart(2, "0")}-${String(cal.day).padStart(2, "0")}`;
}

/**
 * Formats a date string into "October 17, 2027" (or "Oct 17, 2027" when short=true)
 * without timezone off-by-one shifts.
 */
export function formatWeddingDate(input?: string, short = false): string {
  if (!input) return "";
  const cal = parseCalendarDate(input);
  if (!cal) return input;
  const months = short ? SHORT_MONTH_NAMES : MONTH_NAMES;
  return `${months[cal.month - 1]} ${cal.day}, ${cal.year}`;
}

/**
 * Normalizes a time input ("17:30", "05:30 PM", "5:30 pm") to 24-hour "HH:mm".
 */
export function parseTime24(input?: string): { hours: number; minutes: number } | null {
  if (!input || typeof input !== "string") return null;
  const cleaned = input.trim().replace(/\s*\([^)]*\)\s*/g, " ").trim();
  const ampmMatch = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampmMatch) {
    let h = Number(ampmMatch[1]);
    const m = Number(ampmMatch[2]);
    const period = ampmMatch[3].toUpperCase();
    if (period === "PM" && h < 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return { hours: h, minutes: m };
  }
  const h24Match = cleaned.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (h24Match) {
    const h = Number(h24Match[1]);
    const m = Number(h24Match[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return { hours: h, minutes: m };
  }
  return null;
}

export function toTime24String(input?: string): string {
  const t = parseTime24(input);
  if (!t) return "";
  return `${String(t.hours).padStart(2, "0")}:${String(t.minutes).padStart(2, "0")}`;
}

/**
 * Formats "17:30" -> "05:30 PM".
 */
export function formatTime12(input?: string): string {
  if (!input) return "";
  const t = parseTime24(input);
  if (!t) return input;
  const period = t.hours >= 12 ? "PM" : "AM";
  const h12 = t.hours % 12 === 0 ? 12 : t.hours % 12;
  return `${String(h12).padStart(2, "0")}:${String(t.minutes).padStart(2, "0")} ${period}`;
}

/**
 * Normalizes a timezone specification (e.g., "IST", "+05:30", "UTC", "-05:00")
 * into an ISO-8601 numeric offset string. Defaults to "+05:30" (IST).
 */
export function normalizeTimezoneOffset(tz?: string): string {
  if (!tz || typeof tz !== "string") return "+05:30";
  const trimmed = tz.trim().toUpperCase();
  if (trimmed === "IST" || trimmed === "ASIA/KOLKATA" || trimmed === "ASIA/CALCUTTA") {
    return "+05:30";
  }
  if (trimmed === "UTC" || trimmed === "Z" || trimmed === "GMT") {
    return "+00:00";
  }
  if (/^[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  return "+05:30";
}

/**
 * Builds an explicit timezone-aware ISO timestamp so local Indian wedding times
 * are never interpreted as UTC.
 */
export function buildTargetIso(
  weddingDate?: string,
  muhurthamTime?: string,
  timezone?: string
): string {
  const cal = parseCalendarDate(weddingDate) || { year: 2027, month: 10, day: 17 };
  const t = parseTime24(muhurthamTime) || { hours: 17, minutes: 30 };
  const offset = normalizeTimezoneOffset(timezone);
  const datePart = `${cal.year}-${String(cal.month).padStart(2, "0")}-${String(cal.day).padStart(2, "0")}`;
  const timePart = `${String(t.hours).padStart(2, "0")}:${String(t.minutes).padStart(2, "0")}:00`;
  return `${datePart}T${timePart}${offset}`;
}

/**
 * Computes a clean date range label across the enabled events & wedding date,
 * e.g., "October 16 – 18, 2027" or "Oct 29 – Nov 2, 2027".
 */
export function deriveDateRangeDisplay(
  dateStrings: string[],
  fallbackDate?: string
): string {
  const parsed = dateStrings
    .concat(fallbackDate ? [fallbackDate] : [])
    .map(parseCalendarDate)
    .filter((d): d is { year: number; month: number; day: number } => Boolean(d));

  if (parsed.length === 0) return formatWeddingDate(fallbackDate) || "October 17, 2027";

  const sorted = [...parsed].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.month !== b.month) return a.month - b.month;
    return a.day - b.day;
  });

  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (first.year === last.year && first.month === last.month && first.day === last.day) {
    return `${MONTH_NAMES[first.month - 1]} ${first.day}, ${first.year}`;
  }
  if (first.year === last.year && first.month === last.month) {
    return `${MONTH_NAMES[first.month - 1]} ${first.day} – ${last.day}, ${first.year}`;
  }
  if (first.year === last.year) {
    return `${SHORT_MONTH_NAMES[first.month - 1]} ${first.day} – ${SHORT_MONTH_NAMES[last.month - 1]} ${last.day}, ${first.year}`;
  }
  return `${SHORT_MONTH_NAMES[first.month - 1]} ${first.day}, ${first.year} – ${SHORT_MONTH_NAMES[last.month - 1]} ${last.day}, ${last.year}`;
}

export function getCountdownBreakdown(targetIso: string): {
  days: number;
  hours: number;
  mins: number;
  seconds: number;
  isPast: boolean;
} {
  const targetMs = new Date(targetIso).getTime();
  if (isNaN(targetMs)) {
    return { days: 0, hours: 0, mins: 0, seconds: 0, isPast: false };
  }
  const rawDiff = targetMs - Date.now();
  const diff = Math.max(0, rawDiff);
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: rawDiff <= 0,
  };
}
