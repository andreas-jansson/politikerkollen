const dates = new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const times = new Intl.DateTimeFormat("sv-SE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Stockholm" });
const months = new Intl.DateTimeFormat("sv-SE", { month: "long", year: "numeric", timeZone: "UTC" });
const numbers = new Intl.NumberFormat("sv-SE");
const percents = new Intl.NumberFormat("sv-SE", { style: "percent", maximumFractionDigits: 1 });
const wholePercents = new Intl.NumberFormat("sv-SE", { style: "percent", maximumFractionDigits: 0 });

export const UNKNOWN = "Uppgift saknas";

export const formatDate = (iso: string | null) => (iso ? dates.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)) : UNKNOWN);
export const formatMonth = (iso: string | null) => (iso ? months.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)) : UNKNOWN);
export const formatTime = (iso: string | null) => (iso ? times.format(new Date(iso)) : UNKNOWN);
export const formatNumber = (value: number | null) => (value === null ? UNKNOWN : numbers.format(value));

export const formatKronor = (value: number | null) => (value === null ? UNKNOWN : `${numbers.format(value)}\u00a0kr`);
/** Procentsatser som redan är uttryckta i procent, t.ex. 27.5. */
export const formatPercent = (value: number) => percents.format(value / 100);

/** Hela procent av en andel mellan 0 och 1. */
export const formatRounded = (share: number | null) => (share === null ? UNKNOWN : wholePercents.format(share));

/** Andelen är okänd, inte noll, när det inte finns något att dela med. */
export const formatShare = (part: number, whole: number) => (whole > 0 ? percents.format(part / whole) : UNKNOWN);

export function formatPeriod(start: string | null, end: string | null, current: boolean): string {
  const from = start ? formatDate(start) : "okänt datum";
  if (current) return `sedan ${from}`;
  return `${from} – ${end ? formatDate(end) : "okänt datum"}`;
}
